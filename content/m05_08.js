// ===================== MODULE 5 =====================
JQ.push({
  id: 'm5', title: 'Loops', level: 'Easy → Medium',
  lesson: `
${pre`
for (int i = 1; i <= 5; i++) { ... }      // known number of steps
while (n > 0) { n /= 10; }               // repeat while a condition holds
do { choice = sc.nextInt(); } while (choice != 0);  // body runs at least once`}
<p><code>break</code> leaves the loop immediately. <code>continue</code> skips to the next iteration. A <code>for</code> loop's three parts are init, condition and update. The condition is checked <b>before</b> every pass.</p>
<p><b>Patterns you'll use constantly</b></p>
<ul><li><b>Accumulator:</b> <code>sum += x;</code> inside a loop</li>
<li><b>Digit loop:</b> <code>while (n &gt; 0) { int d = n % 10; n /= 10; }</code></li>
<li><b>Nested loops</b> for rows × columns (patterns, tables, matrices)</li>
<li><b>Prime check:</b> only test divisors while <code>i * i &lt;= n</code>, which is O(√n) instead of O(n)</li></ul>
<p><b>Off-by-one errors</b> are the #1 loop bug. Before you run, ask: does the loop run n times or n+1? Should it be <code>&lt;</code> or <code>&lt;=</code>? Trace the first and last iterations by hand.</p>
<p>Use <code>long</code> when values grow fast. Factorial overflows <code>int</code> at 13!.</p>`,
  items: [
    { id: 'm5q1', type: 'quiz', diff: 'e', title: 'Loop steps',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 10; i += 3) System.out.print(i + " ");
    }
}`, expect: '0 3 6 9', options: ['0 3 6 9', '0 3 6', '3 6 9', '0 3 6 9 12'], answer: 0,
      explain: 'i takes the values 0, 3, 6 and 9. The next value, 12, fails <code>i &lt; 10</code>, so the loop ends.' },
    { id: 'm5q2', type: 'quiz', diff: 'e', title: 'do-while',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        int i = 10;
        do {
            System.out.print(i);
            i++;
        } while (i < 5);
    }
}`, expect: '10', options: ['Nothing', '10', '10 11 12 13 14', 'Infinite loop'], answer: 1,
      explain: 'A do-while runs its body once <b>before</b> checking the condition. 11 &lt; 5 is false, so it stops after one pass.' },
    { id: 'm5q3', type: 'quiz', diff: 'm', title: 'break and continue',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 10; i++) {
            if (i % 2 == 0) continue;
            if (i > 7) break;
            System.out.print(i + " ");
        }
    }
}`, expect: '1 3 5 7', options: ['1 3 5 7 9', '1 3 5 7', '1 3 5', '2 4 6'], answer: 1,
      explain: 'Even numbers are skipped by <code>continue</code>. At i = 9, which is odd and greater than 7, <code>break</code> ends the loop before 9 is printed.' },
    { id: 'm5c1', type: 'code', diff: 'e', title: 'Multiplication table',
      desc: `<p>Read n and print its table from 1 to 10 in the format <code>n x i = p</code>.</p><pre class="io">7 x 1 = 7
7 x 2 = 14
...
7 x 10 = 70</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= 10; i++) System.out.println(n + " x " + i + " = " + n * i);
    }
}`, tests: [{ in: '7\n' }, { in: '1\n' }, { in: '12\n' }],
      hint: 'One for loop from 1 to 10 inclusive.' },
    { id: 'm5c2', type: 'code', diff: 'e', title: 'Sum and even sum',
      desc: `<p>Read n (1 to 100000). Print the sum of 1..n and the sum of the even numbers in 1..n.</p><pre class="io">Input:  10
Sum: 55
Even sum: 30</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long sum = 0, even = 0;
        for (int i = 1; i <= n; i++) {
            sum += i;
            if (i % 2 == 0) even += i;
        }
        System.out.println("Sum: " + sum);
        System.out.println("Even sum: " + even);
    }
}`, tests: [{ in: '10\n', out: 'Sum: 55\nEven sum: 30\n' }, { in: '1\n' }, { in: '7\n' }, { in: '100000\n' }],
      hint: 'Use <code>long</code>. The sum for n = 100000 is about 5 billion, which overflows an int.' },
    { id: 'm5c3', type: 'code', diff: 'e', title: 'Factorial',
      desc: `<p>Read n (0 to 20) and print <code>n! = value</code>. Remember that 0! = 1.</p><pre class="io">5! = 120</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long f = 1;
        for (int i = 2; i <= n; i++) f *= i;
        System.out.println(n + "! = " + f);
    }
}`, tests: [{ in: '5\n', out: '5! = 120\n' }, { in: '0\n' }, { in: '13\n' }, { in: '20\n' }],
      hint: '20! = 2432902008176640000 still fits in a <code>long</code>. 13! already overflows an int.' },
    { id: 'm5c4', type: 'code', diff: 'e', title: 'FizzBuzz',
      desc: `<p>Read n. For i = 1..n print <code>FizzBuzz</code> if i is divisible by 15, <code>Fizz</code> if by 3, <code>Buzz</code> if by 5, otherwise i. Print one value per line.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) System.out.println("FizzBuzz");
            else if (i % 3 == 0) System.out.println("Fizz");
            else if (i % 5 == 0) System.out.println("Buzz");
            else System.out.println(i);
        }
    }
}`, tests: [{ in: '15\n' }, { in: '1\n' }, { in: '31\n' }],
      hint: 'Check 15 first. Otherwise the 3 rule catches 15 and you print Fizz.' },
    { id: 'm5c5', type: 'code', diff: 'm', title: 'Prime check',
      desc: `<p>Read n (1 ≤ n ≤ 2,000,000,000). Print <code>Prime</code> or <code>Not prime</code>. The solution must be fast, so a loop up to n will time out on big inputs.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static boolean isPrime(long n) {
        if (n < 2) return false;
        if (n % 2 == 0) return n == 2;
        for (long i = 3; i * i <= n; i += 2)
            if (n % i == 0) return false;
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        System.out.println(isPrime(n) ? "Prime" : "Not prime");
    }
}`, tests: [{ in: '7\n', out: 'Prime\n' }, { in: '1\n', out: 'Not prime\n' }, { in: '2\n' }, { in: '91\n' }, { in: '1999999973\n' }, { in: '2000000000\n' }],
      hint: 'If n has a divisor greater than √n, it also has one smaller than √n. So stop when <code>i * i &gt; n</code>, and use long for i to avoid overflow.' },
    { id: 'm5c6', type: 'code', diff: 'e', title: 'Reverse the digits',
      desc: `<p>Read a non-negative integer and print its digits reversed as a number. Leading zeros disappear: 1200 → 21. Use arithmetic, not Strings.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int rev = 0;
        while (n > 0) {
            rev = rev * 10 + n % 10;
            n /= 10;
        }
        System.out.println(rev);
    }
}`, tests: [{ in: '1234\n', out: '4321\n' }, { in: '1200\n', out: '21\n' }, { in: '0\n' }, { in: '7\n' }, { in: '100000\n' }],
      hint: '<code>rev = rev * 10 + n % 10</code>, then <code>n /= 10</code>, until n is 0.' },
    { id: 'm5c7', type: 'code', diff: 'm', title: 'Number pyramid',
      desc: `<p>Read n (1–9) and print a pyramid. Row i has (n − i) leading spaces, then the digits 1..i..1. Don't print trailing spaces.</p><pre class="io">Input: 4
   1
  121
 12321
1234321</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= n; i++) {
            StringBuilder row = new StringBuilder();
            for (int s = 0; s < n - i; s++) row.append(' ');
            for (int k = 1; k <= i; k++) row.append(k);
            for (int k = i - 1; k >= 1; k--) row.append(k);
            System.out.println(row);
        }
    }
}`, tests: [{ in: '4\n', out: '   1\n  121\n 12321\n1234321\n' }, { in: '1\n' }, { in: '9\n' }],
      hint: 'Each row is three inner loops: spaces, counting up to i, then counting down from i−1.' },
    { id: 'm5c8', type: 'code', diff: 'm', title: 'Collatz explorer',
      desc: `<p>Start from n. If it's even, halve it. If it's odd, replace it with 3n + 1. Repeat until it reaches 1. Print the number of steps and the highest value reached (including n itself).</p><pre class="io">Input: 6
Steps: 8
Peak: 16</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        long peak = n;
        int steps = 0;
        while (n != 1) {
            n = (n % 2 == 0) ? n / 2 : 3 * n + 1;
            peak = Math.max(peak, n);
            steps++;
        }
        System.out.println("Steps: " + steps);
        System.out.println("Peak: " + peak);
    }
}`, tests: [{ in: '6\n', out: 'Steps: 8\nPeak: 16\n' }, { in: '1\n' }, { in: '27\n' }, { in: '837799\n' }],
      hint: 'Use long, because the values can climb well above the starting number. 27 peaks at 9232.' },
  ]
});

// ===================== MODULE 6 =====================
JQ.push({
  id: 'm6', title: 'Methods', level: 'Easy → Medium',
  lesson: `
<p>A method packages logic under a name. In Java you declare the return type and every parameter's type.</p>
${pre`
static int gcd(int a, int b) {      // returns int, takes two ints
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}`}
<p><b>Pass-by-value:</b> Java always copies the argument. For primitives (<code>int</code>, <code>double</code>) the method gets a copy, so changing it doesn't affect the caller. For objects and arrays, the <i>reference</i> is copied, so the method can modify the object's contents but can't make the caller's variable point to a different object.</p>
<p><b>Overloading:</b> methods can share a name if their parameter lists differ, for example <code>area(double r)</code> and <code>area(double w, double h)</code>. The compiler picks the closest match. A <code>char</code> argument can widen to <code>int</code>.</p>
<p><b>Why bother?</b> A method that <i>returns</i> a value (instead of printing) can be tested, reused and combined. Keep <code>main</code> for input and output, and put the logic in methods.</p>`,
  items: [
    { id: 'm6q1', type: 'quiz', diff: 'e', title: 'Pass-by-value',
      q: 'What is printed?', code: J`public class Main {
    static void bump(int x) {
        x = x + 10;
    }

    public static void main(String[] args) {
        int a = 5;
        bump(a);
        System.out.println(a);
    }
}`, expect: '5', options: ['15', '5', '10', 'Compile error'], answer: 1,
      explain: '<code>bump</code> receives a copy of 5. Changing that copy never touches <code>a</code>. To change it, return the new value: <code>a = bump(a);</code>' },
    { id: 'm6q2', type: 'quiz', diff: 'h', title: 'Overload resolution',
      q: 'What is printed?', code: J`public class Main {
    static void show(int x)    { System.out.println("int"); }
    static void show(long x)   { System.out.println("long"); }
    static void show(double x) { System.out.println("double"); }

    public static void main(String[] args) {
        show('A');
    }
}`, expect: 'int', options: ['char', 'int', 'long', 'Compile error: no show(char)'], answer: 1,
      explain: 'There is no <code>show(char)</code>, so the compiler uses widening primitive conversion and chooses the <i>closest</i> wider type: char → int.' },
    { id: 'm6q3', type: 'quiz', diff: 'e', title: 'void methods',
      q: 'Which statement about <code>static void printLine()</code> is true?',
      options: ['It must end with return 0;', 'It returns nothing, so int x = printLine(); does not compile', 'It returns null', 'void methods cannot be static'],
      answer: 1, explain: '<code>void</code> means no return value. You can use a bare <code>return;</code> to exit early, but you can\'t assign the call to a variable.' },
    { id: 'm6c1', type: 'code', diff: 'e', title: 'isEven()',
      desc: `<p>Write <code>static boolean isEven(int n)</code>. Read a count k, then k integers. For each one, print <code>even</code> or <code>odd</code> using your method. Negative numbers are included.</p>`,
      starter: J`import java.util.Scanner;

public class Main {

    static boolean isEven(int n) {
        // TODO
        return false;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Read k, then k numbers

    }
}`,
      sol: J`import java.util.Scanner;

public class Main {
    static boolean isEven(int n) {
        return n % 2 == 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int k = sc.nextInt();
        for (int i = 0; i < k; i++)
            System.out.println(isEven(sc.nextInt()) ? "even" : "odd");
    }
}`, tests: [{ in: '3\n4 7 0\n', out: 'even\nodd\neven\n' }, { in: '4\n-3 -8 1 2\n' }],
      hint: 'Use <code>n % 2 == 0</code>. Checking <code>n % 2 == 1</code> for odd fails on negatives, because -3 % 2 is -1.' },
    { id: 'm6c2', type: 'code', diff: 'e', title: 'power(base, exp)',
      desc: `<p>Write <code>static long power(int base, int exp)</code> with a loop (no <code>Math.pow</code>). Read base and exp (exp ≥ 0, the result fits in a long) and print the result.</p>`,
      starter: J`import java.util.Scanner;

public class Main {

    static long power(int base, int exp) {
        // TODO
        return 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(power(sc.nextInt(), sc.nextInt()));
    }
}`,
      sol: J`import java.util.Scanner;

public class Main {
    static long power(int base, int exp) {
        long r = 1;
        for (int i = 0; i < exp; i++) r *= base;
        return r;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(power(sc.nextInt(), sc.nextInt()));
    }
}`, tests: [{ in: '2 10\n', out: '1024\n' }, { in: '5 0\n', out: '1\n' }, { in: '-3 3\n' }, { in: '2 62\n' }],
      hint: 'Start with <code>long r = 1</code> and multiply exp times. Anything to the power 0 is 1.' },
    { id: 'm6c3', type: 'code', diff: 'm', title: 'GCD and LCM',
      desc: `<p>Write <code>gcd(a, b)</code> using Euclid's algorithm and <code>lcm(a, b)</code> using gcd. Read two positive integers.</p><pre class="io">Input: 12 18
GCD: 6
LCM: 36</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static long gcd(long a, long b) {
        while (b != 0) {
            long t = a % b;
            a = b;
            b = t;
        }
        return a;
    }

    static long lcm(long a, long b) {
        return a / gcd(a, b) * b;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        System.out.println("GCD: " + gcd(a, b));
        System.out.println("LCM: " + lcm(a, b));
    }
}`, tests: [{ in: '12 18\n', out: 'GCD: 6\nLCM: 36\n' }, { in: '7 13\n' }, { in: '100 10\n' }, { in: '1000000 999999\n' }],
      hint: 'gcd(a, b) = gcd(b, a % b) until b is 0. Compute lcm as <code>a / gcd * b</code>: dividing first avoids overflow.' },
    { id: 'm6c4', type: 'code', diff: 'm', title: 'Perfect numbers in a range',
      desc: `<p>A perfect number equals the sum of its proper divisors: 6 = 1 + 2 + 3. Write <code>static boolean isPerfect(int n)</code>. Read a and b and print every perfect number in [a, b], one per line, or <code>None</code> if there are none.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static boolean isPerfect(int n) {
        if (n < 2) return false;
        int sum = 1;
        for (int i = 2; (long) i * i <= n; i++) {
            if (n % i == 0) {
                sum += i;
                if (i != n / i) sum += n / i;
            }
        }
        return sum == n;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt();
        boolean any = false;
        for (int n = a; n <= b; n++) {
            if (isPerfect(n)) {
                System.out.println(n);
                any = true;
            }
        }
        if (!any) System.out.println("None");
    }
}`, tests: [{ in: '1 30\n', out: '6\n28\n' }, { in: '29 400\n', out: 'None\n' }, { in: '1 10000\n' }],
      hint: 'Divisors come in pairs (i, n/i), so loop only while i*i ≤ n. Don\'t count 1 as perfect, and don\'t count the square root twice.' },
  ]
});

// ===================== MODULE 7 =====================
JQ.push({
  id: 'm7', title: 'Arrays', level: 'Easy → Medium',
  lesson: `
${pre`
int[] a = new int[5];          // five zeros
int[] b = {3, 1, 4, 1, 5};     // initializer
a.length                       // 5 (a field, not a method)
for (int x : b) sum += x;      // for-each: read-only walk
System.out.println(java.util.Arrays.toString(b)); // [3, 1, 4, 1, 5]`}
<p><b>Fixed size:</b> an array can't grow. Use <code>ArrayList</code> (module 14) when you need that. Indexes run from 0 to <code>length - 1</code>. Going outside that range throws <code>ArrayIndexOutOfBoundsException</code> at runtime.</p>
<p><b>Default values:</b> numbers start at 0, booleans at <code>false</code>, and objects (including Strings) at <code>null</code>.</p>
<p><b>Arrays are objects:</b> <code>int[] c = b;</code> copies the <i>reference</i>, so both names point to the same array. Copy for real with <code>b.clone()</code> or <code>Arrays.copyOf(b, b.length)</code>.</p>
<p><b>Reading n numbers:</b></p>
${pre`
int n = sc.nextInt();
int[] arr = new int[n];
for (int i = 0; i < n; i++) arr[i] = sc.nextInt();`}
<p><b>Printing space-separated without a trailing space:</b> build a <code>StringBuilder</code> and add the separator <i>before</i> every element except the first.</p>`,
  items: [
    { id: 'm7q1', type: 'quiz', diff: 'e', title: 'Default values',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        int[] a = new int[3];
        String[] s = new String[2];
        System.out.println(a[1] + " " + s[0]);
    }
}`, expect: '0 null', options: ['0 null', '0 ""', 'null null', 'Compile error: not initialized'], answer: 0,
      explain: 'Array elements always get default values: 0 for numbers, <code>null</code> for object references. (Local <i>variables</i> are different: you must initialize those yourself.)' },
    { id: 'm7q2', type: 'quiz', diff: 'm', title: 'Shared reference',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        int[] b = a;
        b[0] = 9;
        System.out.println(a[0]);
    }
}`, expect: '9', options: ['1', '9', '0', 'Compile error'], answer: 1,
      explain: '<code>b = a</code> copies the reference. Both names point to the same array, so a change through b shows up through a.' },
    { id: 'm7q3', type: 'quiz', diff: 'e', title: 'Out of bounds',
      q: 'What happens?', code: J`public class Main {
    public static void main(String[] args) {
        int[] a = new int[5];
        a[5] = 1;
    }
}`, expectException: 'ArrayIndexOutOfBoundsException',
      options: ['The array grows to 6 elements', 'Compile error', 'ArrayIndexOutOfBoundsException at runtime', 'Nothing; index 5 is ignored'], answer: 2,
      explain: 'Valid indexes are 0–4. The compiler doesn\'t check index values, so the JVM throws when the line runs. This bounds check is why Java has no classic buffer overflow.' },
    { id: 'm7c1', type: 'code', diff: 'e', title: 'Sum and average',
      desc: `<p>Read n, then n integers. Print the sum and the average (2 decimals).</p><pre class="io">Input:
4
10 20 30 45
Sum: 105
Average: 26.25</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        long sum = 0;
        for (int i = 0; i < n; i++) {
            a[i] = sc.nextInt();
            sum += a[i];
        }
        System.out.println("Sum: " + sum);
        System.out.printf("Average: %.2f%n", (double) sum / n);
    }
}`, tests: [{ in: '4\n10 20 30 45\n', out: 'Sum: 105\nAverage: 26.25\n' }, { in: '1\n-7\n' }, { in: '3\n1 2 2\n' }],
      hint: 'Cast before dividing: <code>(double) sum / n</code>.' },
    { id: 'm7c2', type: 'code', diff: 'e', title: 'Min and max',
      desc: `<p>Read n (≥ 1), then n integers. Print <code>Min: x</code> and <code>Max: y</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int min = Integer.MAX_VALUE, max = Integer.MIN_VALUE;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (x < min) min = x;
            if (x > max) max = x;
        }
        System.out.println("Min: " + min);
        System.out.println("Max: " + max);
    }
}`, tests: [{ in: '5\n3 -2 9 4 0\n', out: 'Min: -2\nMax: 9\n' }, { in: '1\n42\n' }, { in: '3\n-5 -5 -9\n' }],
      hint: 'Start min at <code>Integer.MAX_VALUE</code> and max at <code>Integer.MIN_VALUE</code>, or use the first element.' },
    { id: 'm7c3', type: 'code', diff: 'e', title: 'Reverse an array',
      desc: `<p>Read n and n integers. Reverse the array <b>in place</b> by swapping, then print it space-separated.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        for (int i = 0, j = n - 1; i < j; i++, j--) {
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(i == 0 ? "" : " ").append(a[i]);
        System.out.println(sb);
    }
}`, tests: [{ in: '5\n1 2 3 4 5\n', out: '5 4 3 2 1\n' }, { in: '1\n9\n' }, { in: '4\n8 -1 0 3\n' }],
      hint: 'Two pointers: i from the start and j from the end. Swap, then move both toward the middle until they meet.' },
    { id: 'm7c4', type: 'code', diff: 'e', title: 'Count occurrences',
      desc: `<p>Read n, n integers, then a target. Print <code>T appears K time(s)</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int t = sc.nextInt(), k = 0;
        for (int x : a) if (x == t) k++;
        System.out.println(t + " appears " + k + " time(s)");
    }
}`, tests: [{ in: '6\n1 3 3 7 3 1\n3\n', out: '3 appears 3 time(s)\n' }, { in: '3\n1 2 3\n9\n' }],
      hint: 'A for-each loop with a counter.' },
    { id: 'm7c5', type: 'code', diff: 'm', title: 'Second largest (distinct)',
      desc: `<p>Read n and n integers. Print the second largest <b>distinct</b> value, or <code>None</code> if every value is the same. Do it in one pass, without sorting.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long first = Long.MIN_VALUE, second = Long.MIN_VALUE;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (x > first) {
                second = first;
                first = x;
            } else if (x < first && x > second) {
                second = x;
            }
        }
        System.out.println(second == Long.MIN_VALUE ? "None" : String.valueOf(second));
    }
}`, tests: [{ in: '5\n4 9 2 9 7\n', out: '7\n' }, { in: '3\n5 5 5\n', out: 'None\n' }, { in: '2\n-1 -2\n' }, { in: '6\n1 2 3 4 5 6\n' }, { in: '1\n8\n' }],
      hint: 'Track <code>first</code> and <code>second</code>. When you find a new max, the old max becomes second. Ignore values equal to first.' },
    { id: 'm7c6', type: 'code', diff: 'm', title: 'Rotate right by k',
      desc: `<p>Read n, n integers, then k (0 ≤ k ≤ 10⁹). Rotate the array right by k positions and print it.</p><pre class="io">1 2 3 4 5, k=2  →  4 5 1 2 3</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int k = (int) (sc.nextLong() % n);
        int[] r = new int[n];
        for (int i = 0; i < n; i++) r[(i + k) % n] = a[i];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(i == 0 ? "" : " ").append(r[i]);
        System.out.println(sb);
    }
}`, tests: [{ in: '5\n1 2 3 4 5\n2\n', out: '4 5 1 2 3\n' }, { in: '3\n7 8 9\n0\n' }, { in: '4\n1 2 3 4\n1000000000\n' }, { in: '3\n1 2 3\n4\n' }],
      hint: 'Rotating by k is the same as rotating by k % n. Element i moves to index (i + k) % n.' },
    { id: 'm7c7', type: 'code', diff: 'm', title: 'Remove duplicates',
      desc: `<p>Read n and n integers. Print the values with duplicates removed, keeping the <b>first</b> occurrence order. Use arrays only (no Set).</p><pre class="io">3 1 3 2 1  →  3 1 2</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] out = new int[n];
        int m = 0;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            boolean seen = false;
            for (int j = 0; j < m; j++) if (out[j] == x) { seen = true; break; }
            if (!seen) out[m++] = x;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) sb.append(i == 0 ? "" : " ").append(out[i]);
        System.out.println(sb);
    }
}`, tests: [{ in: '5\n3 1 3 2 1\n', out: '3 1 2\n' }, { in: '4\n7 7 7 7\n' }, { in: '3\n1 2 3\n' }],
      hint: 'Keep a second array plus a count m. Before adding x, scan the first m slots for it.' },
  ]
});

// ===================== MODULE 8 =====================
JQ.push({
  id: 'm8', title: 'Strings', level: 'Easy → Medium',
  lesson: `
<p>A <code>String</code> is an <b>immutable</b> object. Methods like <code>toUpperCase()</code> return a <i>new</i> String and leave the original unchanged.</p>
<table class="t"><tr><th>Method</th><th>Example → result</th></tr>
<tr><td><code>length()</code></td><td><code>"java".length()</code> → 4</td></tr>
<tr><td><code>charAt(i)</code></td><td><code>"java".charAt(0)</code> → 'j'</td></tr>
<tr><td><code>substring(a, b)</code></td><td>chars a..b-1. <code>"hacker".substring(1, 4)</code> → "ack"</td></tr>
<tr><td><code>indexOf(s)</code></td><td>first position or -1</td></tr>
<tr><td><code>split(regex)</code></td><td><code>"a b".split(" ")</code> → ["a", "b"]. Use <code>"\\\\s+"</code> for runs of spaces</td></tr>
<tr><td><code>trim()</code>, <code>toLowerCase()</code>, <code>replace(a, b)</code>, <code>contains(s)</code></td><td></td></tr></table>
<p><b>Character helpers:</b> <code>Character.isLetter(c)</code>, <code>isDigit</code>, <code>isUpperCase</code>, <code>toLowerCase(c)</code>. Arithmetic works on chars: <code>c - 'a'</code> gives 0–25.</p>
<p><b>StringBuilder</b> is the mutable version. Use it to build strings in loops: <code>s += x</code> copies the whole string every time, which is O(n²).</p>
${pre`
StringBuilder sb = new StringBuilder();
for (char c : text.toCharArray())
    if (Character.isLetter(c)) sb.append(Character.toLowerCase(c));
String cleaned = sb.toString();
boolean pal = cleaned.equals(new StringBuilder(cleaned).reverse().toString());`}`,
  items: [
    { id: 'm8q1', type: 'quiz', diff: 'e', title: 'Immutability',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        String s = "java";
        s.toUpperCase();
        System.out.println(s);
    }
}`, expect: 'java', options: ['JAVA', 'java', 'Java', 'Compile error'], answer: 1,
      explain: 'Strings never change. <code>toUpperCase()</code> returned "JAVA", but the result was thrown away. Write <code>s = s.toUpperCase();</code> instead.' },
    { id: 'm8q2', type: 'quiz', diff: 'e', title: 'substring indexes',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        String s = "Cybersecurity";
        System.out.println(s.substring(5, 9));
    }
}`, expect: 'secu', options: ['secur', 'secu', 'rsec', 'ecur'], answer: 1,
      explain: 'Indexes: C0 y1 b2 e3 r4 s5 e6 c7 u8 r9. substring(5, 9) includes 5 and excludes 9, which gives s-e-c-u.' },
    { id: 'm8q3', type: 'quiz', diff: 'm', title: 'StringBuilder chain',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        String r = new StringBuilder("abc").reverse().append("!").insert(0, "#").toString();
        System.out.println(r);
    }
}`, expect: '#cba!', options: ['#abc!', '!cba#', '#cba!', 'cba!#'], answer: 2,
      explain: 'Each call changes the same builder and returns it: reverse → "cba", append → "cba!", insert at 0 → "#cba!".' },
    { id: 'm8c1', type: 'code', diff: 'e', title: 'Vowels and consonants',
      desc: `<p>Read a line of text. Count vowels (a, e, i, o, u, either case) and consonants (all other letters). Ignore digits, spaces and symbols.</p><pre class="io">Input: Hello World!
Vowels: 3
Consonants: 7</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        int v = 0, c = 0;
        for (char ch : s.toLowerCase().toCharArray()) {
            if (ch < 'a' || ch > 'z') continue;
            if ("aeiou".indexOf(ch) >= 0) v++; else c++;
        }
        System.out.println("Vowels: " + v);
        System.out.println("Consonants: " + c);
    }
}`, tests: [{ in: 'Hello World!\n', out: 'Vowels: 3\nConsonants: 7\n' }, { in: 'AEIOU xyz 123\n' }, { in: 'Rhythm\n' }],
      hint: 'Lowercase first. <code>"aeiou".indexOf(ch) &gt;= 0</code> is a neat membership test.' },
    { id: 'm8c2', type: 'code', diff: 'e', title: 'Palindrome sentence',
      desc: `<p>Read a line. Ignoring case and every character that isn't a letter or digit, print <code>Palindrome</code> or <code>Not a palindrome</code>.</p><pre class="io">A man, a plan, a canal: Panama  →  Palindrome</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray())
            if (Character.isLetterOrDigit(c)) sb.append(Character.toLowerCase(c));
        String t = sb.toString();
        boolean pal = t.equals(new StringBuilder(t).reverse().toString());
        System.out.println(pal ? "Palindrome" : "Not a palindrome");
    }
}`, tests: [{ in: 'A man, a plan, a canal: Panama\n', out: 'Palindrome\n' }, { in: 'race a car\n', out: 'Not a palindrome\n' }, { in: 'Was it a car or a cat I saw?\n' }, { in: '12321\n' }],
      hint: 'Clean the text first, then compare it with its reverse. Or use two pointers moving inward.' },
    { id: 'm8c3', type: 'code', diff: 'e', title: 'Word count',
      desc: `<p>Read a line and print the number of words. Words are separated by one or more spaces, and the line may have leading or trailing spaces. An empty line has 0 words.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";
        System.out.println(s.isEmpty() ? 0 : s.split("\\s+").length);
    }
}`, tests: [{ in: 'the quick brown fox\n', out: '4\n' }, { in: '   lots    of   spaces   \n', out: '3\n' }, { in: '\n', out: '0\n' }, { in: 'one\n' }],
      hint: '<code>trim()</code>, then <code>split("\\\\s+")</code>. Handle the empty string separately: <code>"".split(...)</code> returns an array of length 1.' },
    { id: 'm8c4', type: 'code', diff: 'e', title: 'Title Case',
      desc: `<p>Read a line. Print it with each word capitalized (first letter uppercase, the rest lowercase) and words separated by exactly one space.</p><pre class="io">  hELLO   java   world  →  Hello Java World</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] words = sc.nextLine().trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (String w : words) {
            if (w.isEmpty()) continue;
            if (sb.length() > 0) sb.append(' ');
            sb.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1).toLowerCase());
        }
        System.out.println(sb);
    }
}`, tests: [{ in: '  hELLO   java   world  \n', out: 'Hello Java World\n' }, { in: 'aklan state university\n' }, { in: 'x\n' }],
      hint: 'Split on <code>\\\\s+</code>. For each word: <code>toUpperCase(w.charAt(0))</code> + <code>w.substring(1).toLowerCase()</code>.' },
    { id: 'm8c5', type: 'code', diff: 'm', title: 'Letter frequency',
      desc: `<p>Read a line. Count each letter, ignoring case and non-letters. Print <code>letter: count</code> in alphabetical order, only for letters that appear.</p><pre class="io">Input: Java!
a: 2
j: 1
v: 1</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().toLowerCase();
        int[] freq = new int[26];
        for (char c : s.toCharArray())
            if (c >= 'a' && c <= 'z') freq[c - 'a']++;
        for (int i = 0; i < 26; i++)
            if (freq[i] > 0) System.out.println((char) ('a' + i) + ": " + freq[i]);
    }
}`, tests: [{ in: 'Java!\n', out: 'a: 2\nj: 1\nv: 1\n' }, { in: 'The quick brown fox jumps over the lazy dog\n' }, { in: 'zzz AAA\n' }],
      hint: 'An <code>int[26]</code> works as a counter array: index = <code>c - \'a\'</code>. Cast back with <code>(char) (\'a\' + i)</code>.' },
    { id: 'm8c6', type: 'code', diff: 'm', title: 'Anagram check',
      desc: `<p>Read two lines. Ignoring spaces and case, print <code>Anagrams</code> if they use exactly the same letters, otherwise <code>Not anagrams</code>.</p><pre class="io">Dormitory / Dirty room  →  Anagrams</pre>`,
      starter: SC,
      sol: J`import java.util.Arrays;
import java.util.Scanner;

public class Main {
    static String key(String s) {
        char[] c = s.replace(" ", "").toLowerCase().toCharArray();
        Arrays.sort(c);
        return new String(c);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.nextLine(), b = sc.nextLine();
        System.out.println(key(a).equals(key(b)) ? "Anagrams" : "Not anagrams");
    }
}`, tests: [{ in: 'Dormitory\nDirty room\n', out: 'Anagrams\n' }, { in: 'listen\nsilent\n' }, { in: 'hello\nworld\n', out: 'Not anagrams\n' }, { in: 'aab\nabb\n' }],
      hint: 'Two approaches: sort the characters of both strings and compare, or count letters with int[26].' },
    { id: 'm8c7', type: 'code', diff: 'm', title: 'Caesar cipher',
      desc: `<p>Line 1 is the mode, <code>E</code> (encrypt) or <code>D</code> (decrypt). Line 2 is the shift (0–25). Line 3 is the text. Shift letters only, keep their case, and wrap around: z + 1 → a. Leave every other character unchanged.</p><pre class="io">E
3
Attack at Dawn!  →  Dwwdfn dw Gdzq!</pre><p>This is the oldest cipher in CTF crypto categories. It can be broken by trying all 26 shifts.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static String shift(String s, int k) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isUpperCase(c)) sb.append((char) ('A' + (c - 'A' + k) % 26));
            else if (Character.isLowerCase(c)) sb.append((char) ('a' + (c - 'a' + k) % 26));
            else sb.append(c);
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String mode = sc.nextLine().trim();
        int k = Integer.parseInt(sc.nextLine().trim());
        String text = sc.nextLine();
        System.out.println(shift(text, mode.equals("E") ? k : (26 - k) % 26));
    }
}`, tests: [{ in: 'E\n3\nAttack at Dawn!\n', out: 'Dwwdfn dw Gdzq!\n' }, { in: 'D\n3\nDwwdfn dw Gdzq!\n', out: 'Attack at Dawn!\n' }, { in: 'E\n13\nHello, World 2026\n' }, { in: 'D\n1\nabc XYZ\n' }, { in: 'E\n0\nsame\n' }],
      hint: 'Shift with <code>(c - \'a\' + k) % 26</code>. Decrypting by k is the same as encrypting by 26 − k, which keeps % from going negative.' },
    { id: 'm8c8', type: 'code', diff: 'm', title: 'Password strength checker',
      desc: `<p>Read a password (one line) and check five rules, in this order:</p>
<ol><li><code>at least 8 characters</code></li><li><code>an uppercase letter</code></li><li><code>a lowercase letter</code></li><li><code>a digit</code></li><li><code>a special character</code> (anything that is not a letter or digit)</li></ol>
<p>For each rule that fails, print <code>Missing: rule</code> in the order above. Then print <code>Strength: STRONG</code> (5 rules met), <code>MEDIUM</code> (3–4) or <code>WEAK</code> (0–2).</p><pre class="io">Input: hunter22
Missing: an uppercase letter
Missing: a special character
Strength: MEDIUM</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String p = sc.hasNextLine() ? sc.nextLine() : "";
        boolean up = false, low = false, dig = false, spec = false;
        for (char c : p.toCharArray()) {
            if (Character.isUpperCase(c)) up = true;
            else if (Character.isLowerCase(c)) low = true;
            else if (Character.isDigit(c)) dig = true;
            else spec = true;
        }
        boolean[] ok = {p.length() >= 8, up, low, dig, spec};
        String[] names = {"at least 8 characters", "an uppercase letter", "a lowercase letter", "a digit", "a special character"};
        int met = 0;
        for (int i = 0; i < 5; i++) {
            if (ok[i]) met++;
            else System.out.println("Missing: " + names[i]);
        }
        System.out.println("Strength: " + (met == 5 ? "STRONG" : met >= 3 ? "MEDIUM" : "WEAK"));
    }
}`, tests: [{ in: 'hunter22\n', out: 'Missing: an uppercase letter\nMissing: a special character\nStrength: MEDIUM\n' }, { in: 'P@ssw0rd!\n', out: 'Strength: STRONG\n' }, { in: 'abc\n' }, { in: 'ABCDEFGH\n' }, { in: 'x y z 1 2\n' }],
      hint: 'Walk through the characters once and set four boolean flags. Keep the rule names in an array so the output order is fixed.' },
  ]
});
