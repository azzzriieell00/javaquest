// ===================== MODULE 1 =====================
JQ.push({
  id: 'm1', title: 'Basics & Output', level: 'Easy',
  lesson: `
<p>Every Java program lives inside a <b>class</b>. The JVM starts running at the <code>main</code> method. On JavaQuest your public class must be named <code>Main</code> (file <code>Main.java</code>).</p>
${pre`
public class Main {                       // class name = file name
    public static void main(String[] args) {   // entry point
        System.out.println("Hello");      // prints + newline
        System.out.print("No newline ");  // prints, cursor stays
        System.out.println("here");
    }
}`}
<table class="t"><tr><th>Piece</th><th>Meaning</th></tr>
<tr><td><code>public</code></td><td>visible to the JVM from outside the class</td></tr>
<tr><td><code>static</code></td><td>runs without creating an object first</td></tr>
<tr><td><code>void</code></td><td>returns nothing</td></tr>
<tr><td><code>String[] args</code></td><td>command-line arguments</td></tr></table>
<p><b>Escape sequences</b> inside strings: <code>\\n</code> newline, <code>\\t</code> tab, <code>\\"</code> double quote, <code>\\\\</code> backslash.</p>
<p><b>Rules Python users trip on:</b> every statement ends with <code>;</code>, blocks use <code>{ }</code> (indentation is only style), and Java is case-sensitive: <code>system.out</code> will not compile.</p>`,
  items: [
    { id: 'm1q1', type: 'quiz', diff: 'e', title: 'The entry point',
      q: 'Which <code>main</code> signature lets the JVM start your program?',
      options: ['public void main(String args)', 'public static void main(String[] args)', 'static int main(String[] args)', 'public static main(String[] args)'],
      answer: 1, explain: 'The JVM looks for exactly <code>public static void main(String[] args)</code>. A different return type or parameter type compiles, but the program will not launch.' },
    { id: 'm1q2', type: 'quiz', diff: 'e', title: 'print vs println',
      q: 'What does this program print?',
      code: J`public class Main {
    public static void main(String[] args) {
        System.out.print("A");
        System.out.println("B");
        System.out.print("C");
    }
}`, expect: 'AB\nC',
      options: ['A B C on three lines', 'AB on line 1, C on line 2', 'ABC on one line', 'A on line 1, BC on line 2'],
      answer: 1, explain: '<code>print</code> leaves the cursor on the same line; <code>println</code> moves to the next line <i>after</i> printing. So A and B share line 1, and C starts line 2.' },
    { id: 'm1q3', type: 'quiz', diff: 'e', title: 'Case sensitivity',
      q: 'What happens when you compile this?',
      code: J`public class Main {
    public static void main(String[] args) {
        system.out.println("Hi");
    }
}`, expectCompileError: true,
      options: ['Prints Hi', 'Compile error: package system does not exist', 'Runtime exception', 'Prints nothing'],
      answer: 1, explain: 'Java is case-sensitive. The class is <code>System</code> with a capital S. javac treats <code>system</code> as an unknown package and reports an error.' },
    { id: 'm1c1', type: 'code', diff: 'e', title: 'Hello, JavaQuest',
      desc: `<p>Print exactly these two lines:</p><pre class="io">Hello, JavaQuest!
I am learning Java.</pre>`,
      starter: NOIN,
      sol: J`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, JavaQuest!");
        System.out.println("I am learning Java.");
    }
}`, tests: [{ in: '', out: 'Hello, JavaQuest!\nI am learning Java.\n' }],
      hint: 'Two <code>System.out.println</code> calls. Spelling, punctuation and capital letters must match exactly.' },
    { id: 'm1c2', type: 'code', diff: 'e', title: 'Print a box',
      desc: `<p>Print this box exactly (8 dashes, 2 spaces on each side of JAVA):</p><pre class="io">+--------+
|  JAVA  |
+--------+</pre>`,
      starter: NOIN,
      sol: J`public class Main {
    public static void main(String[] args) {
        System.out.println("+--------+");
        System.out.println("|  JAVA  |");
        System.out.println("+--------+");
    }
}`, tests: [{ in: '', out: '+--------+\n|  JAVA  |\n+--------+\n' }],
      hint: 'Count characters carefully. Each line is 10 characters wide.' },
    { id: 'm1c3', type: 'code', diff: 'e', title: 'Escape sequences',
      desc: J`<p>Print these three lines. The third line has a <b>tab</b> character between A and B.</p><pre class="io">He said "Java is fun!"
Path: C:\Users\Rance
A	B</pre><p>Use escape sequences: <code>\"</code>, <code>\\</code>, <code>\t</code>.</p>`,
      starter: NOIN,
      sol: J`public class Main {
    public static void main(String[] args) {
        System.out.println("He said \"Java is fun!\"");
        System.out.println("Path: C:\\Users\\Rance");
        System.out.println("A\tB");
    }
}`, tests: [{ in: '', out: 'He said "Java is fun!"\nPath: C:\\Users\\Rance\nA\tB\n' }],
      hint: 'A single backslash in the output needs <code>\\\\</code> in the source, because <code>\\</code> starts an escape sequence.' },
  ]
});

// ===================== MODULE 2 =====================
JQ.push({
  id: 'm2', title: 'Variables, Types & Operators', level: 'Easy',
  lesson: `
<p>Java is <b>statically typed</b>: a variable's type is fixed when you declare it.</p>
<table class="t"><tr><th>Type</th><th>Size</th><th>Example</th></tr>
<tr><td><code>int</code></td><td>32-bit, about ±2.1 billion</td><td><code>int age = 18;</code></td></tr>
<tr><td><code>long</code></td><td>64-bit</td><td><code>long big = 9_000_000_000L;</code></td></tr>
<tr><td><code>double</code></td><td>64-bit decimal</td><td><code>double gpa = 1.75;</code></td></tr>
<tr><td><code>char</code></td><td>one UTF-16 unit</td><td><code>char c = 'A';</code></td></tr>
<tr><td><code>boolean</code></td><td>true/false</td><td><code>boolean ok = true;</code></td></tr>
<tr><td><code>String</code></td><td>object, not a primitive</td><td><code>String s = "hi";</code></td></tr></table>
<p><b>Integer division truncates.</b> <code>7 / 2</code> is <code>3</code>. If either side is a double, you get <code>3.5</code>. Casting does the conversion: <code>(double) a / b</code>.</p>
<p><b>Modulo</b> <code>%</code> gives the remainder and keeps the sign of the left side: <code>-7 % 3 == -1</code>.</p>
<p><b>Overflow</b> wraps around silently: <code>Integer.MAX_VALUE + 1</code> becomes the most negative int. Use <code>long</code> for big values.</p>
<p><b>printf</b> formats output: <code>%d</code> int, <code>%.2f</code> double with 2 decimals, <code>%s</code> string, <code>%n</code> newline, <code>%02d</code> zero-padded to width 2.</p>
${pre`
int total = 3725;
int h = total / 3600, m = total % 3600 / 60, s = total % 60;
System.out.printf("%d:%02d:%02d%n", h, m, s);   // 1:02:05`}`,
  items: [
    { id: 'm2q1', type: 'quiz', diff: 'e', title: 'Integer division',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        System.out.println(7 / 2);
        System.out.println(7 / 2.0);
    }
}`, expect: '3\n3.5', options: ['3.5 and 3.5', '3 and 3.5', '3 and 3', '4 and 3.5'], answer: 1,
      explain: '<code>7 / 2</code> is int ÷ int, so the result is truncated to 3. <code>2.0</code> is a double, so the second division is done in floating point.' },
    { id: 'm2q2', type: 'quiz', diff: 'm', title: 'Negative modulo',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        System.out.println(-7 % 3);
    }
}`, expect: '-1', options: ['2', '-1', '1', '-2'], answer: 1,
      explain: 'In Java the remainder takes the sign of the dividend (left side): -7 = 3 × (-2) + (-1). Python gives 2 here, so watch out.' },
    { id: 'm2q3', type: 'quiz', diff: 'm', title: 'char arithmetic',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        char c = 'A';
        System.out.println(c + 1);
        System.out.println((char) (c + 1));
    }
}`, expect: '66\nB', options: ['B and B', '66 and B', 'A1 and B', '66 and 66'], answer: 1,
      explain: "<code>c + 1</code> promotes the char to int (A = 65), so the result is 66. Casting back to <code>char</code> gives 'B'." },
    { id: 'm2q4', type: 'quiz', diff: 'm', title: 'Overflow',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        int x = Integer.MAX_VALUE;
        x++;
        System.out.println(x);
    }
}`, expect: '-2147483648', options: ['2147483648', 'An ArithmeticException', '-2147483648', '0'], answer: 2,
      explain: 'int arithmetic wraps around in two\'s complement with no error. MAX_VALUE + 1 becomes MIN_VALUE. This is a real source of security bugs (integer overflow).' },
    { id: 'm2q5', type: 'quiz', diff: 'm', title: 'String concatenation order',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        System.out.println(1 + 2 + "3" + 4 + 5);
    }
}`, expect: '3345', options: ['12345', '3345', '339', '15'], answer: 1,
      explain: '<code>+</code> is evaluated left to right. 1 + 2 = 3 (numbers). 3 + "3" = "33" (now a String). After that, every + is concatenation: "334", then "3345".' },
    { id: 'm2c1', type: 'code', diff: 'e', title: 'Rectangle calculator',
      desc: `<p>Read two integers <b>width</b> and <b>height</b>. Print the area and the perimeter.</p><p><b>Input:</b> <code>width height</code></p><pre class="io">Area: 15
Perimeter: 16</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int w = sc.nextInt(), h = sc.nextInt();
        System.out.println("Area: " + (w * h));
        System.out.println("Perimeter: " + (2 * (w + h)));
    }
}`, tests: [{ in: '5 3\n', out: 'Area: 15\nPerimeter: 16\n' }, { in: '10 10\n' }, { in: '1 7\n' }, { in: '1000 2000\n' }],
      hint: 'Put arithmetic in parentheses inside the string: <code>"Area: " + (w * h)</code>. Without them, Java concatenates first.' },
    { id: 'm2c2', type: 'code', diff: 'e', title: 'Celsius to Fahrenheit',
      desc: `<p>Read a temperature in Celsius (a decimal number). Print it in Fahrenheit with exactly 2 decimals, followed by <code> F</code>.</p><p>Formula: F = C × 9 / 5 + 32</p><pre class="io">Input:  37
Output: 98.60 F</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double c = sc.nextDouble();
        double f = c * 9 / 5 + 32;
        System.out.printf("%.2f F%n", f);
    }
}`, tests: [{ in: '37\n', out: '98.60 F\n' }, { in: '0\n' }, { in: '-40\n' }, { in: '25.5\n' }],
      hint: 'Use <code>printf("%.2f F%n", f)</code>. Careful: <code>9 / 5</code> on its own is int division and equals 1.' },
    { id: 'm2c3', type: 'code', diff: 'e', title: 'Seconds to H:MM:SS',
      desc: `<p>Read a number of seconds (0 to 1,000,000). Print it as <code>H:MM:SS</code>. Minutes and seconds always use 2 digits.</p><pre class="io">Input:  3725
Output: 1:02:05</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int t = sc.nextInt();
        System.out.printf("%d:%02d:%02d%n", t / 3600, t % 3600 / 60, t % 60);
    }
}`, tests: [{ in: '3725\n', out: '1:02:05\n' }, { in: '0\n' }, { in: '59\n' }, { in: '86399\n' }, { in: '1000000\n' }],
      hint: 'Hours = t / 3600. Minutes = (t % 3600) / 60. Seconds = t % 60. Use <code>%02d</code> for zero padding.' },
    { id: 'm2c4', type: 'code', diff: 'e', title: 'Digit sum (3 digits)',
      desc: `<p>Read a 3-digit positive integer and print the sum of its digits. Use <code>/</code> and <code>%</code>, not Strings.</p><pre class="io">Input:  472
Output: 13</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int sum = n / 100 + n / 10 % 10 + n % 10;
        System.out.println(sum);
    }
}`, tests: [{ in: '472\n', out: '13\n' }, { in: '100\n' }, { in: '999\n' }, { in: '505\n' }],
      hint: '<code>n % 10</code> gives the last digit. <code>n / 10 % 10</code> gives the middle one. <code>n / 100</code> gives the first.' },
  ]
});

// ===================== MODULE 3 =====================
JQ.push({
  id: 'm3', title: 'Input with Scanner', level: 'Easy',
  lesson: `
<p><code>Scanner</code> reads <b>tokens</b> from standard input. On JavaQuest, tests feed input through stdin. In the free Run mode you type your input in the <b>Input</b> box before running.</p>
<table class="t"><tr><th>Method</th><th>Reads</th></tr>
<tr><td><code>nextInt()</code> / <code>nextDouble()</code> / <code>nextLong()</code></td><td>next token parsed as a number</td></tr>
<tr><td><code>next()</code></td><td>next word (stops at whitespace)</td></tr>
<tr><td><code>nextLine()</code></td><td>rest of the current line</td></tr>
<tr><td><code>hasNextInt()</code> / <code>hasNextLine()</code></td><td>checks before reading</td></tr></table>
<p><b>The classic trap:</b> <code>nextInt()</code> stops right before the Enter key. A following <code>nextLine()</code> reads that leftover newline and returns <code>""</code>.</p>
${pre`
int age = sc.nextInt();
sc.nextLine();                // consume the leftover newline
String name = sc.nextLine();  // now reads the real line`}
<p><b>Test-friendly output:</b> in graded challenges, don't print prompts like <code>Enter a number:</code> unless the task asks for them. The checker compares your output exactly.</p>`,
  items: [
    { id: 'm3q1', type: 'quiz', diff: 'm', title: 'The nextLine trap',
      q: 'The input is <code>21</code> on the first line and <code>Rance</code> on the second. What is printed?',
      code: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int age = sc.nextInt();
        String name = sc.nextLine();
        System.out.println("[" + name + "]");
    }
}`, stdin: '21\nRance\n', expect: '[]', options: ['[Rance]', '[]', '[21]', 'InputMismatchException'], answer: 1,
      explain: '<code>nextInt()</code> reads 21 but leaves the newline. <code>nextLine()</code> then returns the empty rest of line 1. Fix it with an extra <code>sc.nextLine()</code>.' },
    { id: 'm3q2', type: 'quiz', diff: 'e', title: 'next() vs nextLine()',
      q: 'The input line is <code>Rance Sabino</code>. What is printed?',
      code: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next();
        System.out.println(a);
    }
}`, stdin: 'Rance Sabino\n', expect: 'Rance', options: ['Rance Sabino', 'Rance', 'Sabino', 'Nothing'], answer: 1,
      explain: '<code>next()</code> returns one whitespace-separated token. Use <code>nextLine()</code> to get the whole line.' },
    { id: 'm3c1', type: 'code', diff: 'e', title: 'Greeting',
      desc: `<p>Line 1 is a full name (it may contain spaces). Line 2 is an age. Print:</p><pre class="io">Hello, Rance Sabino! Next year you will be 19.</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        int age = sc.nextInt();
        System.out.println("Hello, " + name + "! Next year you will be " + (age + 1) + ".");
    }
}`, tests: [{ in: 'Rance Sabino\n18\n', out: 'Hello, Rance Sabino! Next year you will be 19.\n' }, { in: 'Ada\n36\n' }, { in: 'Juan Dela Cruz\n0\n' }],
      hint: 'Read the name with <code>nextLine()</code> first, then the age with <code>nextInt()</code>. This order avoids the trap.' },
    { id: 'm3c2', type: 'code', diff: 'm', title: 'Exer5: Calculator with methods',
      desc: `<p>This is your class exercise, made gradable. Write the methods <code>add</code>, <code>subtract</code>, <code>multiply</code> (return <code>int</code>) and <code>divide</code> (returns <code>double</code>). Call them from <code>main</code>.</p>
<p><b>Input:</b> line 1 course/year/section, line 2 name, then choice (1–4), first number, second number.</p>
<p><b>Output</b> (no prompts):</p><pre class="io">Hi Rochanny Tolentino of BS InfoTech - SE 1A!
The product is 500.</pre>
<p>Use the words <b>sum</b>, <b>difference</b>, <b>product</b> and <b>quotient</b>. Division prints the double, for example <code>The quotient is 3.5.</code> If the divisor is 0, print <code>Cannot divide by zero.</code> For any other choice, print <code>Invalid choice.</code></p>`,
      starter: J`import java.util.Scanner;

public class Main {

    // TODO: static int add(int a, int b) ... subtract, multiply
    // TODO: static double divide(int a, int b)

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String section = sc.nextLine();
        String name = sc.nextLine();
        int choice = sc.nextInt();
        int a = sc.nextInt();
        int b = sc.nextInt();
        // Write your code here

    }
}`,
      sol: J`import java.util.Scanner;

public class Main {
    static int add(int a, int b) { return a + b; }
    static int subtract(int a, int b) { return a - b; }
    static int multiply(int a, int b) { return a * b; }
    static double divide(int a, int b) { return (double) a / b; }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String section = sc.nextLine();
        String name = sc.nextLine();
        int choice = sc.nextInt();
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println("Hi " + name + " of " + section + "!");
        switch (choice) {
            case 1: System.out.println("The sum is " + add(a, b) + "."); break;
            case 2: System.out.println("The difference is " + subtract(a, b) + "."); break;
            case 3: System.out.println("The product is " + multiply(a, b) + "."); break;
            case 4:
                if (b == 0) System.out.println("Cannot divide by zero.");
                else System.out.println("The quotient is " + divide(a, b) + ".");
                break;
            default: System.out.println("Invalid choice.");
        }
    }
}`, tests: [
        { in: 'BS InfoTech - SE 1A\nRochanny Tolentino\n3\n50\n10\n', out: 'Hi Rochanny Tolentino of BS InfoTech - SE 1A!\nThe product is 500.\n' },
        { in: 'BSIT 1B\nRance\n4\n7\n2\n', out: 'Hi Rance of BSIT 1B!\nThe quotient is 3.5.\n' },
        { in: 'BSIT 1B\nRance\n1\n-5\n12\n' }, { in: 'BSIT 1B\nRance\n2\n3\n10\n' },
        { in: 'X\nY\n4\n9\n0\n' }, { in: 'X\nY\n7\n1\n1\n' }],
      hint: 'A <code>switch</code> on choice works well. Check <code>b == 0</code> before calling divide.' },
    { id: 'm3c3', type: 'code', diff: 'e', title: 'Average of three',
      desc: `<p>Read three decimal numbers and print their average with 2 decimals.</p><pre class="io">Input:  90 85.5 78
Output: Average: 84.50</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double a = sc.nextDouble(), b = sc.nextDouble(), c = sc.nextDouble();
        System.out.printf("Average: %.2f%n", (a + b + c) / 3);
    }
}`, tests: [{ in: '90 85.5 78\n', out: 'Average: 84.50\n' }, { in: '1 2 3\n' }, { in: '100 100 99\n' }, { in: '0 0 1\n' }],
      hint: 'Use <code>nextDouble()</code> three times. Divide by 3 and format with <code>%.2f</code>.' },
  ]
});

// ===================== MODULE 4 =====================
JQ.push({
  id: 'm4', title: 'Conditionals', level: 'Easy',
  lesson: `
<p><code>if / else if / else</code> checks conditions <b>top to bottom</b> and runs only the first branch that is true. That makes the order of the conditions matter.</p>
${pre`
if (grade >= 90)      System.out.println("Excellent");
else if (grade >= 75) System.out.println("Passed");
else                  System.out.println("Failed");`}
<p><b>Logical operators:</b> <code>&amp;&amp;</code> (and), <code>||</code> (or), <code>!</code> (not). They short-circuit: in <code>a != 0 &amp;&amp; 10 / a &gt; 1</code> the division never runs when a is 0.</p>
<p><b>switch</b> compares one value against constants. Without <code>break</code>, execution <i>falls through</i> into the next case. Java 14+ also has the arrow form, which never falls through:</p>
${pre`
String day = switch (d) {
    case 1 -> "Monday";
    case 7 -> "Sunday";
    default -> "Other";
};`}
<p><b>Comparing Strings:</b> use <code>a.equals(b)</code>, never <code>==</code>. <code>==</code> checks whether two references point to the same object, not whether the text is the same.</p>
<p><b>Ternary:</b> <code>String r = (x % 2 == 0) ? "even" : "odd";</code></p>`,
  items: [
    { id: 'm4q1', type: 'quiz', diff: 'e', title: 'Order of else-if',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        int score = 95;
        if (score >= 75) System.out.println("Passed");
        else if (score >= 90) System.out.println("Excellent");
        else System.out.println("Failed");
    }
}`, expect: 'Passed', options: ['Excellent', 'Passed', 'Passed and Excellent', 'Failed'], answer: 1,
      explain: '95 >= 75 is checked first and is true, so that branch runs and the rest are skipped. Put the most specific condition first.' },
    { id: 'm4q2', type: 'quiz', diff: 'm', title: 'switch fall-through',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        int d = 2;
        switch (d) {
            case 1: System.out.print("one ");
            case 2: System.out.print("two ");
            case 3: System.out.print("three ");
                break;
            default: System.out.print("other");
        }
    }
}`, expect: 'two three', options: ['two', 'two three', 'two three other', 'one two three'], answer: 1,
      explain: 'Execution jumps to <code>case 2</code>. With no <code>break</code> there, it falls through into case 3 and stops at that <code>break</code>.' },
    { id: 'm4q3', type: 'quiz', diff: 'm', title: '== vs equals',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        String a = "java";
        String b = new String("java");
        System.out.println(a == b);
        System.out.println(a.equals(b));
    }
}`, expect: 'false\ntrue', options: ['true, true', 'false, true', 'true, false', 'false, false'], answer: 1,
      explain: '<code>new String</code> creates a separate object, so <code>==</code> (same object?) is false. <code>equals</code> compares the characters, so it is true.' },
    { id: 'm4c1', type: 'code', diff: 'e', title: 'Grade remark',
      desc: `<p>Line 1 is a name. Line 2 is an integer grade.</p><ul><li>90–100 → <code>Excellent</code></li><li>75–89 → <code>Passed</code></li><li>0–74 → <code>Failed</code></li><li>anything else → <code>Invalid grade</code></li></ul><pre class="io">Hi Rance, your remark is: Passed</pre><p>For an invalid grade, print only <code>Invalid grade</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static String remark(int g) {
        if (g >= 90) return "Excellent";
        if (g >= 75) return "Passed";
        return "Failed";
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        int g = sc.nextInt();
        if (g < 0 || g > 100) System.out.println("Invalid grade");
        else System.out.println("Hi " + name + ", your remark is: " + remark(g));
    }
}`, tests: [{ in: 'Rance\n88\n', out: 'Hi Rance, your remark is: Passed\n' }, { in: 'Gwyn\n95\n' }, { in: 'A\n74\n' }, { in: 'B\n75\n' }, { in: 'C\n90\n' }, { in: 'D\n101\n', out: 'Invalid grade\n' }, { in: 'E\n-1\n' }],
      hint: 'Check for invalid grades first, then go from the highest band down.' },
    { id: 'm4c2', type: 'code', diff: 'e', title: 'Leap year',
      desc: `<p>Read a year. Print <code>Leap year</code> or <code>Not a leap year</code>.</p><p>A year is a leap year if it is divisible by 4 and not by 100, <b>or</b> if it is divisible by 400.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int y = sc.nextInt();
        boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
        System.out.println(leap ? "Leap year" : "Not a leap year");
    }
}`, tests: [{ in: '2024\n', out: 'Leap year\n' }, { in: '1900\n', out: 'Not a leap year\n' }, { in: '2000\n' }, { in: '2026\n' }, { in: '2100\n' }],
      hint: 'Write the whole rule as one boolean expression with <code>&amp;&amp;</code> and <code>||</code>.' },
    { id: 'm4c3', type: 'code', diff: 'e', title: 'Largest of three',
      desc: `<p>Read three integers and print <code>Largest: X</code>. Don't use <code>Math.max</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        int max = a;
        if (b > max) max = b;
        if (c > max) max = c;
        System.out.println("Largest: " + max);
    }
}`, tests: [{ in: '3 9 4\n', out: 'Largest: 9\n' }, { in: '-1 -5 -3\n' }, { in: '7 7 7\n' }, { in: '10 2 10\n' }],
      hint: 'Assume the first number is the largest, then compare it with the other two.' },
    { id: 'm4c4', type: 'code', diff: 'e', title: 'Day of the week',
      desc: `<p>Read a number from 1 to 7 and print the day name (1 = Monday … 7 = Sunday). For anything else, print <code>Invalid day</code>. Use a <code>switch</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int d = sc.nextInt();
        String name = switch (d) {
            case 1 -> "Monday";
            case 2 -> "Tuesday";
            case 3 -> "Wednesday";
            case 4 -> "Thursday";
            case 5 -> "Friday";
            case 6 -> "Saturday";
            case 7 -> "Sunday";
            default -> "Invalid day";
        };
        System.out.println(name);
    }
}`, tests: [{ in: '1\n', out: 'Monday\n' }, { in: '7\n' }, { in: '4\n' }, { in: '0\n' }, { in: '8\n' }],
      hint: 'A switch expression with <code>-&gt;</code> arms returns a value and never falls through.' },
    { id: 'm4c5', type: 'code', diff: 'm', title: 'Triangle classifier',
      desc: `<p>Read three side lengths (integers). Print:</p><ul><li><code>Invalid</code> if any side is &lt;= 0 or the sides break the triangle inequality (each side must be <i>less than</i> the sum of the other two)</li><li>otherwise <code>Equilateral</code>, <code>Isosceles</code> or <code>Scalene</code></li></ul>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a)
            System.out.println("Invalid");
        else if (a == b && b == c) System.out.println("Equilateral");
        else if (a == b || b == c || a == c) System.out.println("Isosceles");
        else System.out.println("Scalene");
    }
}`, tests: [{ in: '3 4 5\n', out: 'Scalene\n' }, { in: '2 2 2\n' }, { in: '5 5 8\n' }, { in: '1 2 3\n', out: 'Invalid\n' }, { in: '0 4 4\n' }, { in: '8 5 5\n' }, { in: '1 10 2\n' }],
      hint: 'Rule out the invalid cases first. A degenerate triangle such as 1 2 3 (a + b == c) is invalid.' },
  ]
});
