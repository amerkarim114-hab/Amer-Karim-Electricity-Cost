#include <cmath>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <regex>
#include <stdexcept>
#include <string>
#include <vector>

namespace power {
using Values = std::vector<double>;
Values energy(double watts, double hours) {
    const double wh = watts * hours;
    return {wh / 1000, wh * 3600, wh};
}

Values calculate(const std::string& mode, const Values& v) {
    const auto need = [](bool valid) {
        if (!valid) throw std::invalid_argument("INVALID_INPUT");
    };
    for (double x : v) need(std::isfinite(x) && x >= 0);
    Values r;
    if (mode == "energy") {
        need(v.size() == 2);
        r = energy(v[0], v[1]);
    } else if (mode == "cost") {
        need(v.size() == 4 && v[1] <= 24);
        const double daily = energy(v[0], v[1])[0];
        const auto whole = energy(v[0], v[1] * v[2]);
        r = {whole[0], daily, whole[0] * v[3], daily * v[3], whole[1]};
    } else if (mode == "total") {
        need(v.size() >= 4 && v.size() <= 202 && v.size() % 2 == 0 && v[1] > 0);
        const double price = v[0], days = v[1];
        double sum = 0;
        r.resize(2);
        for (std::size_t i = 2; i < v.size(); i += 2) {
            need(v[i+1] <= 24);
            const double kwh = energy(v[i], v[i+1] * days)[0];
            sum += kwh;
            r.push_back(kwh);
            r.push_back(kwh * price);
        }
        r[0] = sum;
        r[1] = sum * price;
    } else if (mode == "current") {
        need(v.size() == 2 && v[1] > 0);
        const double amps = v[0] / v[1];
        r = v[0] == 0 ? Values{0} : Values{amps, v[1]/amps};
    } else {
        throw std::invalid_argument("UNKNOWN_MODE");
    }
    for (double x : r) if (!std::isfinite(x)) throw std::range_error("OUT_OF_RANGE");
    return r;
}
}

void run_line(const std::string& line) {
    std::istringstream stream(line);
    std::string mode, token;
    if (!(stream >> mode)) return;
    power::Values values;
    static const std::regex number(R"([+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)");
    try {
        while (stream >> token) {
            if (!std::regex_match(token, number)) throw std::invalid_argument("INVALID_INPUT");
            values.push_back(std::strtod(token.c_str(), nullptr));
        }
    } catch (const std::exception&) {
        std::cout << "ERROR INVALID_INPUT\n";
        return;
    }
    try {
        const auto result = power::calculate(mode, values);
        std::cout << "OK";
        for (double value : result) std::cout << ' ' << std::setprecision(15) << value;
        std::cout << '\n';
    } catch (const std::exception& error) {
        std::cout << "ERROR " << error.what() << '\n';
    }
}

int main(int argc, char* argv[]) {
    if (argc > 1) {
        std::string line = argv[1];
        for (int i = 2; i < argc; ++i) line += std::string(" ") + argv[i];
        run_line(line);
    } else {
        for (std::string line; std::getline(std::cin, line);) run_line(line);
    }
}
