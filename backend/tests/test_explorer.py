"""Every stored finding must reach the reader."""
from types import SimpleNamespace

from app.services.explorer_service import ExplorerService


def _finding(id: int, issue_type: str, severity: str):
    return SimpleNamespace(
        id=id, clause_id=None, issue_type=issue_type, severity=severity,
        confidence=0.8, explanation="e", impact="i", action_text="a",
    )


def test_findings_without_a_dedicated_section_are_still_shown():
    # Rental, sale deed, patta and credit card issues have no section of their own
    findings = [
        _finding(1, "late_fee", "medium"),
        _finding(2, "excessive_deposit", "high"),
        _finding(3, "unclear_maintenance", "medium"),
    ]
    service = ExplorerService(None, None, None, None, None)

    sections = {s.id: s for s in service._sections(findings, {}, {})}

    assert [c.finding_id for c in sections["other"].clauses] == [2, 3]
    assert sections["other"].risk_level == "high"
    assert sum(s.item_count for s in sections.values()) == len(findings)
