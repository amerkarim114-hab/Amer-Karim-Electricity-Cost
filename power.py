"""Appliance energy, cost and ideal resistive-load estimates."""
import math
import re
import sys

NUMBER = re.compile(r'[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?')


def energy(watts, hours):
    watt_hours = watts * hours
    return [watt_hours / 1000, watt_hours * 3600, watt_hours]


def need(valid):
    if not valid:
        raise ValueError('INVALID_INPUT')


def calculate(mode, values):
    need(all(math.isfinite(value) and value >= 0 for value in values))
    if mode == 'energy':
        need(len(values) == 2)
        result = energy(*values)
    elif mode == 'cost':
        need(len(values) == 4 and values[1] <= 24)
        watts, hours, days, price = values
        daily, _, _ = energy(watts, hours)
        kwh, joules, _ = energy(watts, hours * days)
        result = [kwh, daily, kwh * price, daily * price, joules]
    elif mode == 'total':
        need(4 <= len(values) <= 202 and len(values) % 2 == 0 and values[1] > 0)
        price, days = values[:2]
        rows = []
        total = 0.0
        for watts, hours in zip(values[2::2], values[3::2]):
            need(hours <= 24)
            kwh, _, _ = energy(watts, hours * days)
            rows.extend((kwh, kwh * price))
            total += kwh
        result = [total, total * price, *rows]
    elif mode == 'current':
        need(len(values) == 2 and values[1] > 0)
        watts, volts = values
        amps = watts / volts
        if watts > 0 and amps == 0:
            raise ValueError('OUT_OF_RANGE')
        result = [0] if watts == 0 else [amps, volts / amps]
    else:
        raise ValueError('UNKNOWN_MODE')
    if not all(map(math.isfinite, result)):
        raise ValueError('OUT_OF_RANGE')
    return result


def run_line(line):
    mode, *tokens = line.split()
    try:
        need(all(map(NUMBER.fullmatch, tokens)))
        output = calculate(mode, list(map(float, tokens)))
        print('OK', *(format(value, '.15g') for value in output))
    except ValueError as error:
        print('ERROR', error)


if __name__ == '__main__':
    for row in ([' '.join(sys.argv[1:])] if len(sys.argv) > 1 else sys.stdin):
        if row.strip():
            run_line(row)
