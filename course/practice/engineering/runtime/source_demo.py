"""Compare blocking and cooperative input over a real local socket pair.

The input factory receives the same stop event and remaining deadline budget as
the map operation. Each recv uses a finite timeout and returns to a cancel point.
"""
import json
import socket
import threading
import time
from reference import bounded_map


def socket_lines(connection, stop, remaining):
    """Yield newline-delimited integers while honoring cancellation and budget."""
    buffered = b""
    while not stop.is_set():
        budget = remaining()
        if budget is not None and budget <= 0:
            return
        connection.settimeout(0.01 if budget is None else min(0.01, budget))
        try:
            chunk = connection.recv(4096)
        except socket.timeout:
            continue
        if not chunk:
            if buffered:
                yield int(buffered)
            return
        buffered += chunk
        while b"\n" in buffered:
            line, buffered = buffered.split(b"\n", 1)
            if line:
                yield int(line)


def run_example(mode="cooperative", delay=0.15, timeout=0.02,
                cancel_after=None, map_fn=bounded_map):
    reader, writer = socket.socketpair()
    reader.settimeout(1.0)
    stop = threading.Event()

    def send():
        try:
            if not stop.wait(delay):
                writer.sendall(b"7\n")
                # Signal end-of-stream explicitly; close-only EOF can be
                # delayed by the Windows socketpair transport.
                writer.shutdown(socket.SHUT_WR)
        finally:
            writer.close()

    sender = threading.Thread(target=send, name="source-demo-writer")
    sender.start()
    timer = threading.Timer(cancel_after, stop.set) if cancel_after is not None else None
    if timer:
        timer.start()

    def blocking_source():
        # A generator's next() executes this recv on the caller's thread.
        data = reader.recv(4096)
        if data:
            yield int(data)

    source = (lambda event, remaining: socket_lines(reader, event, remaining)) if mode == "cooperative" else blocking_source()
    started = time.monotonic()
    result = {"mode": mode, "source_delay_seconds": delay, "deadline_seconds": timeout}
    try:
        result["values"] = map_fn(lambda value, event: value * value, source,
                                  workers=1, capacity=1, timeout=timeout, cancel=stop)
        result["outcome"] = "completed"
    except Exception as error:
        result["outcome"] = type(error).__name__
    finally:
        result["elapsed_seconds"] = round(time.monotonic() - started, 4)
        stop.set()
        reader.close()
        sender.join()
        if timer:
            timer.cancel()
            timer.join()
    return result


if __name__ == "__main__":
    print(json.dumps([run_example("blocking"), run_example("cooperative"),
                      run_example(delay=0.005, timeout=0.5),
                      run_example(delay=0.25, timeout=1, cancel_after=0.02)], indent=2))
