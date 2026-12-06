"""Code Lab Python checks. Run: python3 code-lab/tests/check_python.py
For every Python lab: the starter passes task 1; the solution passes every task's code patterns
and Python tests and the last task's output pattern (earlier output patterns describe in-between
states, so they are checked in the browser test instead); the starter fails every later Python test, and every still figure's printed output
matches what Python really prints. Uses the computer's own Python, not the browser's."""
import contextlib, io, json, pathlib, re, sys, traceback

ROOT = pathlib.Path(__file__).resolve().parent.parent
app = json.loads((ROOT / "content/app.json").read_text())
ids = [c for m in app["modules"].values() for c in m.get("cards", [])]
passes = fails = 0


def ok(name, cond):
    global passes, fails
    if cond:
        passes += 1
    else:
        fails += 1
        print("FAIL", name)


def run(code, inputs=""):
    """Run code like the page does: answers echoed after each input() prompt. Returns (out, error, namespace)."""
    answers = inputs.split("\n") if inputs else []
    out = io.StringIO()
    ns = {"__name__": "__main__"}

    def fake_input(prompt=""):
        out.write(str(prompt))
        if not answers:
            raise EOFError("EOF when reading a line")
        v = answers.pop(0)
        out.write(v + "\n")
        return v

    ns["input"] = fake_input
    err = None
    with contextlib.redirect_stdout(out):
        try:
            exec(compile(code, "main.py", "exec"), ns)
        except BaseException as e:  # noqa: BLE001 - we report every kind
            err = "".join(traceback.format_exception(e)).strip().split("\n")[-1]
    return out.getvalue(), err, ns


def test(expr, ns):
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            lines = expr.strip().split("\n")
            body, last = "\n".join(lines[:-1]), lines[-1]
            exec(body, ns)
            return bool(eval(last, ns))
        except Exception:
            return False


def js_re(p):
    # The page uses JavaScript regular expressions with the m flag; these patterns are written to mean the same in Python.
    return re.compile(p, re.M)


for cid in ids:
    t = json.loads((ROOT / "content/topics" / f"{cid}.json").read_text())
    for part, cfg in (("lab", t["interactive"]), ("figure", t["mechanism"].get("figure") or {})):
        if cfg.get("tool") != "python":
            continue
        if part == "figure":
            code = cfg["code"]
            if cid == "p2-space-race":
                code = t["interactive"]["code"] + "\n" + code
            out, err, _ = run(code)
            shown = out + (err or "")
            ok(f"{cid}: figure output matches ({shown!r})", shown.rstrip("\n") == cfg["output"].rstrip("\n"))
            continue
        out, err, ns = run(cfg["code"], cfg.get("inputs", ""))
        first = cfg["tasks"][0]["check"]
        ok(f"{cid}: starter passes task 1", (err is None or "error" in first) and (not first.get("out") or js_re(first["out"]).search(out or "")) and (not first.get("test") or test(first["test"], ns)))
        sol = cfg.get("solution")
        if not sol:
            continue
        last = len(cfg["tasks"]) - 1
        for i, task in enumerate(cfg["tasks"]):
            c = task["check"]
            if "error" in c:
                continue  # error tasks are checked against a broken version, not the solution
            s_out, s_err, s_ns = run(sol, cfg.get("checkInputs", cfg.get("inputs", "")))
            ok(f"{cid}: solution runs ({s_err})", s_err is None)
            if c.get("out") and (i == last or c.get("test") is None and i == last):
                ok(f"{cid}: solution output for task {i + 1} /{c['out']}/ in {s_out!r}", js_re(c["out"]).search(s_out))
            if c.get("code"):
                ok(f"{cid}: solution code for task {i + 1}", js_re(c["code"]).search(sol))
            if c.get("test"):
                ok(f"{cid}: solution test for task {i + 1}", test(c["test"], s_ns))
            if i > 0 and c.get("test"):
                ok(f"{cid}: starter does not already pass the test of task {i + 1}", not test(c["test"], ns))

print(f"{passes} passed, {fails} failed")
sys.exit(1 if fails else 0)
