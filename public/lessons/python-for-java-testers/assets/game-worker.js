// Runs pytest in the browser, away from the page, with Pyodide (Python for WebAssembly).
import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';

const JUDGE = `
import contextlib, importlib, io, json, linecache, os, shutil, sys
from pathlib import Path
import pytest

HOME = "/game"
sys.dont_write_bytecode = True


class Counter:
    passed = failed = 0

    def pytest_runtest_logreport(self, report):
        if report.when == "call":
            self.passed += report.passed
            self.failed += report.failed


def forget_modules():
    for name, module in list(sys.modules.items()):
        places = [getattr(module, "__file__", None) or "", *getattr(module, "__path__", [])]
        if any(str(place).startswith(HOME + "/") for place in places):
            del sys.modules[name]
    linecache.clearcache()
    importlib.invalidate_caches()


def run(files, folder):
    os.chdir("/")
    shutil.rmtree(HOME, ignore_errors=True)
    for name, text in files.items():
        path = Path(HOME, name)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    os.chdir(HOME)
    old_path, counter, out = sys.path[:], Counter(), io.StringIO()
    forget_modules()
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            code = pytest.main([folder, "-q", "-p", "no:cacheprovider", "--color=no", "--capture=sys"],
                               plugins=[counter])
    finally:
        sys.path[:] = old_path
        forget_modules()
    return int(code), counter, out.getvalue().strip()


def judge(job):
    job = json.loads(job)
    n, files, needed = job["level"], job["files"], job["needed"]
    code, count, output = run(files, f"lesson{n}")
    enough = count.passed >= needed if n == "10" else count.passed == needed
    passed = code == 0 and enough
    if not passed:
        output += f"\\n\\nNot yet: {count.passed} passed, and this level needs {needed}."
    elif n == "10":  # these tests must fail against the original function, which has the bug
        original = {**files, "lesson10/scoring.py": job["original"]["lesson10/scoring.py"]}
        if run(original, "lesson10")[1].failed == 0:
            passed = False
            output += "\\n\\nNot yet: your tests also pass with the original bug. Add a row that finds it."
    return json.dumps({"passed": passed, "output": output})

judge
`;

const python = (async () => {
  const py = await loadPyodide();
  await py.loadPackage(['pytest', 'requests'], { messageCallback: () => {} });
  const judge = py.runPython(JUDGE);
  postMessage({ ready: true });
  return judge;
})();
python.catch(() => {}); // reported below, for the check that waits for it

onmessage = async ({ data }) => {
  let judge;
  try {
    judge = await python;
  } catch {
    postMessage({ error: 'Python could not be loaded. Check your connection, then try again.' });
    return;
  }
  try {
    postMessage(JSON.parse(judge(JSON.stringify(data))));
  } catch (e) {
    postMessage({ error: 'The check crashed: ' + String(e.message).trim().split('\n').pop() });
  }
};
