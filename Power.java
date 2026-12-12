import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.regex.Pattern;

public final class Power {
    private static final Pattern NUMBER = Pattern.compile("[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)(?:[eE][+-]?[0-9]+)?");

    private static double readNumber(String token) {
        if (!NUMBER.matcher(token).matches()) throw new NumberFormatException("INVALID_INPUT");
        return Double.parseDouble(token);
    }


    private static void require(boolean valid) {
        if (!valid) throw new IllegalArgumentException("INVALID_INPUT");
    }

    private static double[] energy(double watts, double hours) {
        double wh = watts * hours;
        return new double[] {wh / 1000, wh * 3600, wh};
    }

    public static double[] calculate(String mode, double[] v) {
        for (double x : v) require(Double.isFinite(x) && x >= 0);
        double[] result;
        switch (mode) {
            case "energy":
                require(v.length == 2);
                result = energy(v[0], v[1]);
                break;
            case "cost": {
                require(v.length == 4 && v[1] <= 24);
                double daily = energy(v[0], v[1])[0];
                double[] whole = energy(v[0], v[1] * v[2]);
                result = new double[] {whole[0], daily, whole[0] * v[3], daily * v[3], whole[1]};
                break;
            }
            case "total": {
                require(v.length >= 4 && v.length <= 202 && v.length % 2 == 0 && v[1] > 0);
                double price = v[0], days = v[1], sum = 0;
                result = new double[v.length];
                for (int i = 2; i < v.length; i += 2) {
                    require(v[i+1] <= 24);
                    double kwh = energy(v[i], v[i+1] * days)[0];
                    sum += kwh;
                    result[i] = kwh;
                    result[i+1] = kwh * price;
                }
                result[0] = sum;
                result[1] = sum * price;
                break;
            }
            case "current": {
                require(v.length == 2 && v[1] > 0);
                double amps = v[0] / v[1];
                result = v[0] == 0 ? new double[] {0} : new double[] {amps, v[1]/amps};
                break;
            }
            default: throw new IllegalArgumentException("UNKNOWN_MODE");
        }
        for (double x : result)
            if (!Double.isFinite(x)) throw new IllegalArgumentException("OUT_OF_RANGE");
        return result;
    }

    private static void runLine(String line) {
        if (line.isBlank()) return;
        String[] parts = line.trim().split("\\s+");
        double[] values = new double[parts.length - 1];
        try {
            for (int i = 0; i < values.length; i++) values[i] = readNumber(parts[i + 1]);
            StringBuilder output = new StringBuilder("OK");
            for (double value : calculate(parts[0], values)) output.append(' ').append(value);
            System.out.println(output);
        } catch (NumberFormatException error) {
            System.out.println("ERROR INVALID_INPUT");
        } catch (IllegalArgumentException error) {
            System.out.println("ERROR " + error.getMessage());
        }
    }

    public static void main(String[] args) throws IOException {
        if (args.length > 0) {
            runLine(String.join(" ", args));
        } else {
            BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
            for (String line; (line = reader.readLine()) != null;) runLine(line);
        }
    }
}
