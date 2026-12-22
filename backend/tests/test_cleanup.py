import uuid
from datetime import datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest
from celery import signals
from sqlalchemy import select, text

from app.core.config import settings
from app.core.storage import LocalStorage
from app.db.session import SessionLocal
from app.models.document import Document
from app.models.report import Report
from app.models.user import User
from app.services.report_service import ReportService
from app.worker import tasks
from app.worker.celery_app import celery_app


class BucketStorage:
    """Object storage stand-in: not LocalStorage, so nothing sweeps up behind it."""

    def __init__(self, *keys: str, broken: str | None = None):
        self.objects = dict.fromkeys(keys, b"x")
        self.broken = broken

    def put(self, key: str, content: bytes) -> None:
        self.objects[key] = content

    def delete(self, key: str) -> None:
        if key == self.broken:
            raise OSError("storage unavailable")
        self.objects.pop(key, None)


async def _db_reachable() -> bool:
    try:
        async with SessionLocal() as db:
            await db.execute(text("SELECT 1"))
        return True
    except Exception:
        return False


@pytest.fixture
async def expired(monkeypatch):
    """Three documents with reports, all past retention.

    Dated 2000 with a matching cutoff, so a run against a dev database cannot reach
    documents this test did not create.
    """
    if not await _db_reachable():
        pytest.skip("database not reachable")
    monkeypatch.setattr(settings, "FILE_RETENTION_DAYS", 9000)

    tag = uuid.uuid4().hex
    async with SessionLocal() as db:
        user = User(email=f"cleanup-{tag}@example.com", password_hash="x")
        db.add(user)
        await db.flush()
        docs = [
            Document(
                user_id=user.id,
                original_filename="a.pdf",
                file_path=f"uploads/{tag}-{i}.pdf",
                source_type="pdf",
                created_at=datetime(2000, 1, 1),
            )
            for i in range(3)
        ]
        db.add_all(docs)
        await db.flush()
        for i, doc in enumerate(docs):
            db.add(Report(document_id=doc.id, summary_json={}, pdf_path=f"reports/{tag}-{i}.pdf"))
        await db.commit()

        yield SimpleNamespace(
            user_id=user.id,
            uploads=[f"uploads/{tag}-{i}.pdf" for i in range(3)],
            reports=[f"reports/{tag}-{i}.pdf" for i in range(3)],
        )

        await db.delete(user)
        await db.commit()


async def _remaining(user_id: int) -> list[str]:
    async with SessionLocal() as db:
        rows = await db.execute(select(Document.file_path).where(Document.user_id == user_id))
        return list(rows.scalars().all())


async def test_retention_deletes_the_report_with_the_document(expired, monkeypatch):
    store = BucketStorage(*expired.uploads, *expired.reports)
    monkeypatch.setattr(tasks.storage, "get_storage", lambda: store)

    await tasks._cleanup()

    assert store.objects == {}
    assert await _remaining(expired.user_id) == []


async def test_one_storage_error_does_not_block_the_other_documents(expired, monkeypatch):
    stuck = expired.uploads[0]
    store = BucketStorage(*expired.uploads, *expired.reports, broken=stuck)
    monkeypatch.setattr(tasks.storage, "get_storage", lambda: store)

    result = await tasks._cleanup()

    assert result["failed_docs"] == 1
    assert list(store.objects) == [stuck]
    # The row is the only record of the file, so it stays until the file is gone
    assert await _remaining(expired.user_id) == [stuck]

    store.broken = None
    await tasks._cleanup()
    assert store.objects == {}
    assert await _remaining(expired.user_id) == []


def _report_service(store: BucketStorage, existing: str | None) -> ReportService:
    doc = SimpleNamespace(id=1, original_filename="a.pdf", source_type="pdf", doc_type=None)
    risk = SimpleNamespace(
        total_score=0, fee_opacity_score=0, penalty_score=0,
        renewal_score=0, consent_score=0, cancellation_score=0,
    )
    return ReportService(
        documents=MagicMock(get_for_user=AsyncMock(return_value=doc)),
        clauses=MagicMock(list_for_document=AsyncMock(return_value=[])),
        findings=MagicMock(list_for_document=AsyncMock(return_value=[])),
        scores=MagicMock(
            get_risk=AsyncMock(return_value=risk), get_cost=AsyncMock(return_value=None)
        ),
        reports=MagicMock(
            get=AsyncMock(return_value=existing and SimpleNamespace(pdf_path=existing)),
            save=AsyncMock(),
        ),
        store=store,
    )


async def test_reprocessing_replaces_the_stored_report():
    store = BucketStorage("reports/first.pdf")
    service = _report_service(store, existing="reports/first.pdf")

    await service.process(1, 1)

    assert len(store.objects) == 1, "the previous report was left behind"
    assert store.objects[service.reports.save.call_args.args[2]].startswith(b"%PDF")


async def test_a_document_deleted_mid_analysis_leaves_no_report():
    store = BucketStorage()
    service = _report_service(store, existing=None)
    service.reports.save.side_effect = RuntimeError("document row is gone")

    with pytest.raises(RuntimeError):
        await service.process(1, 1)

    assert store.objects == {}


def test_cleanup_is_queued_whenever_the_scheduler_starts(monkeypatch):
    # Hosts that sleep restart the daily timer on every wake, so it never comes due
    send = MagicMock()
    monkeypatch.setattr(celery_app, "send_task", send)

    signals.beat_init.send(sender=None)

    send.assert_called_once_with("cleanup_stale_files")


def test_sweep_removes_only_unreferenced_files(tmp_path):
    up = tmp_path / "uploads"
    rep = tmp_path / "reports"
    up.mkdir()
    rep.mkdir()
    keep = up / "keep.pdf"
    keep.write_text("x")
    orphan = up / "orphan.pdf"
    orphan.write_text("y")
    gitkeep = up / ".gitkeep"
    gitkeep.write_text("")

    store = LocalStorage(root=str(tmp_path))
    removed = tasks._sweep_local_orphans({"uploads/keep.pdf"}, store)

    assert removed == 1
    assert keep.exists()
    assert gitkeep.exists()  # never swept
    assert not orphan.exists()
