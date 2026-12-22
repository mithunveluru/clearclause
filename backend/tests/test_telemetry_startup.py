"""The app must boot with the observability stack configured.

Telemetry is a no-op without an endpoint, so every other test skips it: an
OpenTelemetry upgrade that moved an import passed the whole suite and then crashed
the API at startup. A subprocess, because the setup is global to the process.
"""
import os
import subprocess
import sys


def test_app_imports_with_telemetry_enabled():
    result = subprocess.run(
        [sys.executable, "-c", "import app.main"],
        # Nothing listens here; exporters connect lazily, so only the wiring is tested
        env={**os.environ, "OTEL_EXPORTER_OTLP_ENDPOINT": "http://127.0.0.1:1"},
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert result.returncode == 0, result.stderr
