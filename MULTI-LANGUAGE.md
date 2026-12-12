# Amer Karim | Electricity Cost Calculator

This site estimates energy and cost from a constant input power and a single user-entered tariff. It does not look up utility rates or suggest real fuse/breaker ratings. The optional current panel is a resistive-load example, not hardware advice.

## Run

- Web: run `python3 -m http.server 8000 --bind 127.0.0.1`, then visit `http://127.0.0.1:8000/`.
- JavaScript: `node cli.mjs cost 1000 2 30 1.5` (Node 18+).
- Python: `python3 power.py cost 1000 2 30 1.5`.
- C++: `g++ -std=c++17 -Wall -Wextra -Wpedantic -O2 power.cpp -o power`, then `./power cost 1000 2 30 1.5`.
- Java: `java Power.java cost 1000 2 30 1.5` (JDK 11+).

## Operations

Use ASCII decimals or scientific notation. Each line begins with `OK` and values or `ERROR` and a code. Inputs can also be piped in, one case per line.

| Mode | Inputs | Output |
|---|---|---|
| `energy` | Watts, hours | kWh, joules, Wh |
| `cost` | Watts, hours/day, days, price/kWh | Total kWh, daily kWh, total cost, daily cost, joules |
| `total` | Price/kWh, days, then one or more pairs of watts and hours/day | Total kWh and cost followed by a kWh and cost pair for each appliance |
| `current` | Watts, volts | Amps and ohms, or just zero amps when watts are zero |

Use `python3 verify.py` from the repository root to run the same fixtures with Node, Python, C++ and Java.
