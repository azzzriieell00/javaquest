// ===================== MODULE 9 =====================
JQ.push({
  id: 'm9', title: '2D Arrays', level: 'Medium → Hard',
  lesson: `
<p>A 2D array is an <b>array of arrays</b>. <code>g.length</code> is the number of rows and <code>g[r].length</code> is the length of row r. Rows can even have different lengths (a "jagged" array).</p>
${pre`
int rows = sc.nextInt(), cols = sc.nextInt();
int[][] g = new int[rows][cols];
for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
        g[r][c] = sc.nextInt();`}
<p><b>Useful index facts for an n×n matrix:</b> the main diagonal is <code>g[i][i]</code>, the anti-diagonal is <code>g[i][n-1-i]</code>, and the transpose swaps indexes: <code>t[c][r] = g[r][c]</code>.</p>
<p><b>Matrix multiply</b> (A is r1×c1, B is r2×c2) only works when c1 == r2. Each cell is a dot product: <code>C[i][j] = Σ A[i][k] * B[k][j]</code>, which takes three nested loops.</p>
<p><b>Grid walking</b> (spiral, flood fill, game boards) needs clear <i>boundaries</i>: keep top/bottom/left/right variables and shrink them as you go.</p>`,
  items: [
    { id: 'm9q1', type: 'quiz', diff: 'e', title: 'Rows and columns',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        int[][] g = new int[3][5];
        System.out.println(g.length + " " + g[0].length);
    }
}`, expect: '3 5', options: ['5 3', '3 5', '15 5', '3 3'], answer: 1,
      explain: '<code>new int[3][5]</code> creates 3 rows of 5 columns. <code>g.length</code> counts the rows and <code>g[0].length</code> counts the columns of row 0.' },
    { id: 'm9q2', type: 'quiz', diff: 'm', title: 'Jagged arrays',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        int[][] t = new int[3][];
        for (int i = 0; i < 3; i++) t[i] = new int[i + 1];
        int cells = 0;
        for (int[] row : t) cells += row.length;
        System.out.println(cells);
    }
}`, expect: '6', options: ['3', '6', '9', 'NullPointerException'], answer: 1,
      explain: 'The rows have lengths 1, 2 and 3, so there are 6 cells. Leaving the second size empty lets each row be created with its own length.' },
    { id: 'm9c1', type: 'code', diff: 'm', title: 'Diagonal sums',
      desc: `<p>Read n, then an n×n matrix. Print <code>Main: x</code> (the top-left to bottom-right diagonal) and <code>Anti: y</code> (the top-right to bottom-left diagonal).</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long main = 0, anti = 0;
        for (int r = 0; r < n; r++)
            for (int c = 0; c < n; c++) {
                int v = sc.nextInt();
                if (r == c) main += v;
                if (c == n - 1 - r) anti += v;
            }
        System.out.println("Main: " + main);
        System.out.println("Anti: " + anti);
    }
}`, tests: [{ in: '3\n1 2 3\n4 5 6\n7 8 9\n', out: 'Main: 15\nAnti: 15\n' }, { in: '1\n7\n' }, { in: '4\n1 0 0 2\n0 3 4 0\n0 5 6 0\n7 0 0 8\n' }],
      hint: 'The cell is on the main diagonal when <code>r == c</code>, and on the anti-diagonal when <code>c == n - 1 - r</code>.' },
    { id: 'm9c2', type: 'code', diff: 'm', title: 'Transpose',
      desc: `<p>Read rows r and cols c, then an r×c matrix. Print its c×r transpose, one row per line, space-separated.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        int[][] g = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) g[i][j] = sc.nextInt();
        for (int j = 0; j < c; j++) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < r; i++) sb.append(i == 0 ? "" : " ").append(g[i][j]);
            System.out.println(sb);
        }
    }
}`, tests: [{ in: '2 3\n1 2 3\n4 5 6\n', out: '1 4\n2 5\n3 6\n' }, { in: '1 1\n9\n' }, { in: '3 1\n1\n2\n3\n' }],
      hint: 'Loop over columns on the outside and rows on the inside. Printing <code>g[i][j]</code> in that order is the transpose.' },
    { id: 'm9c3', type: 'code', diff: 'h', title: 'Matrix multiplication',
      desc: `<p>Read r1 c1 and matrix A, then r2 c2 and matrix B. If c1 ≠ r2, print <code>Cannot multiply</code>. Otherwise print A×B row by row.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static long[][] read(Scanner sc, int r, int c) {
        long[][] m = new long[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) m[i][j] = sc.nextLong();
        return m;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r1 = sc.nextInt(), c1 = sc.nextInt();
        long[][] a = read(sc, r1, c1);
        int r2 = sc.nextInt(), c2 = sc.nextInt();
        long[][] b = read(sc, r2, c2);
        if (c1 != r2) {
            System.out.println("Cannot multiply");
            return;
        }
        for (int i = 0; i < r1; i++) {
            StringBuilder sb = new StringBuilder();
            for (int j = 0; j < c2; j++) {
                long s = 0;
                for (int k = 0; k < c1; k++) s += a[i][k] * b[k][j];
                sb.append(j == 0 ? "" : " ").append(s);
            }
            System.out.println(sb);
        }
    }
}`, tests: [{ in: '2 2\n1 2\n3 4\n2 2\n5 6\n7 8\n', out: '19 22\n43 50\n' }, { in: '1 3\n1 2 3\n3 1\n4\n5\n6\n', out: '32\n' }, { in: '2 3\n1 2 3\n4 5 6\n2 2\n1 0\n0 1\n', out: 'Cannot multiply\n' }, { in: '2 3\n1 0 -1\n2 3 4\n3 2\n1 2\n3 4\n5 6\n' }],
      hint: 'Use three loops: i over rows of A, j over columns of B, and k over the shared dimension, adding <code>a[i][k] * b[k][j]</code>.' },
    { id: 'm9c4', type: 'code', diff: 'h', title: 'Spiral order',
      desc: `<p>Read r c and an r×c matrix. Print its elements in clockwise spiral order, starting at the top-left, all on one line.</p><pre class="io">1 2 3
4 5 6      →  1 2 3 6 9 8 7 4 5
7 8 9</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        int[][] g = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) g[i][j] = sc.nextInt();
        int top = 0, bottom = r - 1, left = 0, right = c - 1;
        StringBuilder sb = new StringBuilder();
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) sb.append(g[top][j]).append(' ');
            top++;
            for (int i = top; i <= bottom; i++) sb.append(g[i][right]).append(' ');
            right--;
            if (top <= bottom) {
                for (int j = right; j >= left; j--) sb.append(g[bottom][j]).append(' ');
                bottom--;
            }
            if (left <= right) {
                for (int i = bottom; i >= top; i--) sb.append(g[i][left]).append(' ');
                left++;
            }
        }
        System.out.println(sb.toString().trim());
    }
}`, tests: [{ in: '3 3\n1 2 3\n4 5 6\n7 8 9\n', out: '1 2 3 6 9 8 7 4 5\n' }, { in: '3 4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n', out: '1 2 3 4 8 12 11 10 9 5 6 7\n' }, { in: '1 3\n1 2 3\n' }, { in: '3 1\n1\n2\n3\n' }, { in: '2 2\n1 2\n3 4\n' }],
      hint: 'Keep four boundaries. After walking each edge, shrink that boundary. Check that the region is still non-empty before walking the bottom row and the left column.' },
  ]
});

// ===================== MODULE 10 =====================
JQ.push({
  id: 'm10', title: 'Recursion', level: 'Medium → Hard',
  lesson: `
<p>A recursive method calls itself on a <b>smaller</b> version of the problem. Every recursive method needs:</p>
<ol><li>a <b>base case</b> that stops the recursion, and</li><li>a <b>recursive step</b> that moves toward the base case.</li></ol>
${pre`
static int sumDigits(int n) {
    if (n < 10) return n;                  // base case
    return n % 10 + sumDigits(n / 10);     // smaller problem
}`}
<p>Each call gets its own frame on the <b>call stack</b>. Missing or unreachable base cases recurse forever and crash with <code>StackOverflowError</code>.</p>
<p><b>Backtracking</b> (permutations, subsets, mazes) uses recursion to try a choice, recurse, then <i>undo</i> the choice.</p>
<p><b>Watch the cost:</b> naive <code>fib(n) = fib(n-1) + fib(n-2)</code> makes about 2ⁿ calls. Storing answers you've already computed (<i>memoization</i>) makes it linear.</p>`,
  items: [
    { id: 'm10q1', type: 'quiz', diff: 'm', title: 'Trace the calls',
      q: 'What is printed?', code: J`public class Main {
    static int f(int n) {
        if (n <= 1) return 1;
        return n * f(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(f(7));
    }
}`, expect: '105', options: ['5040', '105', '48', '7'], answer: 1,
      explain: 'f(7) = 7 · f(5) = 7 · 5 · f(3) = 7 · 5 · 3 · f(1) = 7 · 5 · 3 · 1 = 105. This is the "double factorial" 7!!.' },
    { id: 'm10q2', type: 'quiz', diff: 'e', title: 'No base case',
      q: 'What happens when <code>count(1)</code> runs?', code: J`public class Main {
    static int count(int n) {
        return count(n + 1);
    }

    public static void main(String[] args) {
        count(1);
    }
}`, expectException: 'StackOverflowError', options: ['Infinite loop forever, no error', 'Compile error', 'StackOverflowError', 'Returns Integer.MAX_VALUE'], answer: 2,
      explain: 'Every call pushes a new stack frame. Without a base case the stack eventually runs out and the JVM throws <code>StackOverflowError</code>.' },
    { id: 'm10c1', type: 'code', diff: 'm', title: 'Fibonacci (with memo)',
      desc: `<p>Read n (0 ≤ n ≤ 90) and print F(n), where F(0) = 0 and F(1) = 1. Plain recursion is far too slow for n = 90. Add memoization with a <code>long[]</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static long[] memo = new long[91];

    static long fib(int n) {
        if (n < 2) return n;
        if (memo[n] != 0) return memo[n];
        return memo[n] = fib(n - 1) + fib(n - 2);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(fib(sc.nextInt()));
    }
}`, tests: [{ in: '10\n', out: '55\n' }, { in: '0\n', out: '0\n' }, { in: '1\n' }, { in: '50\n' }, { in: '90\n' }],
      hint: 'Before recursing, check <code>memo[n]</code>. After computing a value, store it there. Use long: F(90) is about 2.9 × 10¹⁸.' },
    { id: 'm10c2', type: 'code', diff: 'e', title: 'Recursive digit sum',
      desc: `<p>Write <code>static int sumDigits(long n)</code> <b>recursively</b> (no loops). Read a non-negative long and print the sum of its digits.</p>`,
      starter: J`import java.util.Scanner;

public class Main {

    static int sumDigits(long n) {
        // base case?  recursive step?
        return 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(sumDigits(sc.nextLong()));
    }
}`,
      sol: J`import java.util.Scanner;

public class Main {
    static int sumDigits(long n) {
        if (n < 10) return (int) n;
        return (int) (n % 10) + sumDigits(n / 10);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(sumDigits(sc.nextLong()));
    }
}`, tests: [{ in: '472\n', out: '13\n' }, { in: '0\n' }, { in: '9223372036854775807\n' }],
      hint: 'Base case: a single digit (n &lt; 10). Otherwise return the last digit plus the sum for n / 10.' },
    { id: 'm10c3', type: 'code', diff: 'm', title: 'Decimal to binary',
      desc: `<p>Write <code>static String toBinary(int n)</code> recursively for n ≥ 0. Don't use <code>Integer.toBinaryString</code>. Read n and print its binary form. 0 prints <code>0</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static String toBinary(int n) {
        if (n < 2) return String.valueOf(n);
        return toBinary(n / 2) + (n % 2);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(toBinary(sc.nextInt()));
    }
}`, tests: [{ in: '10\n', out: '1010\n' }, { in: '0\n', out: '0\n' }, { in: '1\n' }, { in: '255\n' }, { in: '2147483647\n' }],
      hint: 'The binary of n is the binary of n / 2 followed by the bit n % 2.' },
    { id: 'm10c4', type: 'code', diff: 'h', title: 'Tower of Hanoi',
      desc: `<p>Read n (1–10). Print every move to bring n disks from peg A to peg C using B, in the format <code>Move disk d from X to Y</code>. End with <code>Total moves: m</code>.</p><pre class="io">Input: 2
Move disk 1 from A to B
Move disk 2 from A to C
Move disk 1 from B to C
Total moves: 3</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static int moves = 0;
    static StringBuilder out = new StringBuilder();

    static void hanoi(int n, char from, char to, char via) {
        if (n == 0) return;
        hanoi(n - 1, from, via, to);
        out.append("Move disk ").append(n).append(" from ").append(from).append(" to ").append(to).append('\n');
        moves++;
        hanoi(n - 1, via, to, from);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        hanoi(sc.nextInt(), 'A', 'C', 'B');
        System.out.print(out);
        System.out.println("Total moves: " + moves);
    }
}`, tests: [{ in: '2\n', out: 'Move disk 1 from A to B\nMove disk 2 from A to C\nMove disk 1 from B to C\nTotal moves: 3\n' }, { in: '1\n' }, { in: '3\n' }, { in: '10\n' }],
      hint: 'Move n−1 disks out of the way (to via), move disk n, then move the n−1 disks on top of it. The total is always 2ⁿ − 1.' },
    { id: 'm10c5', type: 'code', diff: 'h', title: 'All permutations',
      desc: `<p>Read a word of 1–7 <b>distinct</b> characters. Print every permutation in lexicographic (dictionary) order, one per line, followed by <code>Count: k</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Arrays;
import java.util.Scanner;

public class Main {
    static StringBuilder out = new StringBuilder();
    static int count = 0;

    static void permute(char[] chars, boolean[] used, StringBuilder cur) {
        if (cur.length() == chars.length) {
            out.append(cur).append('\n');
            count++;
            return;
        }
        for (int i = 0; i < chars.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            cur.append(chars[i]);
            permute(chars, used, cur);
            cur.deleteCharAt(cur.length() - 1);   // undo (backtrack)
            used[i] = false;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char[] c = sc.next().toCharArray();
        Arrays.sort(c);
        permute(c, new boolean[c.length], new StringBuilder());
        System.out.print(out);
        System.out.println("Count: " + count);
    }
}`, tests: [{ in: 'abc\n', out: 'abc\nacb\nbac\nbca\ncab\ncba\nCount: 6\n' }, { in: 'x\n' }, { in: 'dcba\n' }, { in: 'jAvx\n' }],
      hint: 'Sort the characters first so you generate in order. Then backtrack: pick an unused character, recurse, and un-pick it.' },
  ]
});

// ===================== MODULE 11 =====================
JQ.push({
  id: 'm11', title: 'Classes & Objects', level: 'Medium',
  lesson: `
<p>A <b>class</b> is a blueprint: fields (data) plus methods (behaviour). An <b>object</b> is one instance created with <code>new</code>.</p>
${pre`
class Account {
    private final String owner;      // encapsulated: only Account can touch it
    private double balance;
    private static int created = 0;  // shared by ALL accounts

    Account(String owner) {          // constructor: same name, no return type
        this.owner = owner;          // this.owner = field, owner = parameter
        created++;
    }
    boolean withdraw(double amt) {
        if (amt <= 0 || amt > balance) return false;
        balance -= amt;
        return true;
    }
    double getBalance() { return balance; }
}`}
<ul><li><b>Encapsulation:</b> make fields <code>private</code> and expose methods that keep the object valid (for example, a balance never goes negative).</li>
<li><b><code>static</code></b> members belong to the class, not to any one object.</li>
<li>If you write <i>any</i> constructor, Java no longer provides the default no-argument one.</li>
<li>Override <code>toString()</code> to control how <code>println(obj)</code> looks.</li></ul>
<p>On JavaQuest, put extra classes in the same file <b>without</b> <code>public</code>. Only <code>Main</code> is public.</p>`,
  items: [
    { id: 'm11q1', type: 'quiz', diff: 'e', title: 'Static counter',
      q: 'What is printed?', code: J`class Dog {
    static int count = 0;
    Dog() { count++; }
}

public class Main {
    public static void main(String[] args) {
        new Dog(); new Dog(); new Dog();
        System.out.println(Dog.count);
    }
}`, expect: '3', options: ['1', '3', '0', 'Compile error'], answer: 1,
      explain: 'A static field has one copy shared by all instances. Each constructor call increments the same variable.' },
    { id: 'm11q2', type: 'quiz', diff: 'm', title: 'Shadowing without this',
      q: 'What is printed?', code: J`class Box {
    int size;
    Box(int size) {
        size = size;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Box(5).size);
    }
}`, expect: '0', options: ['5', '0', 'null', 'Compile error'], answer: 1,
      explain: 'Inside the constructor, <code>size</code> refers to the parameter, so <code>size = size</code> assigns the parameter to itself. The field keeps its default of 0. Fix it with <code>this.size = size</code>.' },
    { id: 'm11q3', type: 'quiz', diff: 'm', title: 'Missing default constructor',
      q: 'Does this compile?', code: J`class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
}

public class Main {
    public static void main(String[] args) {
        Point p = new Point();
        System.out.println(p.x);
    }
}`, expectCompileError: true, options: ['Yes, it prints 0', 'No: constructor Point() is not defined', 'Yes, but it throws at runtime', 'Yes, it prints null'], answer: 1,
      explain: 'Java adds a no-argument constructor only when a class declares <b>none</b>. Since Point(int, int) exists, <code>new Point()</code> fails to compile.' },
    { id: 'm11c1', type: 'code', diff: 'm', title: 'Rectangle class',
      desc: `<p>Finish the <code>Rectangle</code> class: <code>area()</code>, <code>perimeter()</code>, <code>isSquare()</code>, and a <code>toString()</code> that returns <code>Rectangle[w x h]</code>. <code>main</code> is already written.</p><pre class="io">Input: 4 4
Rectangle[4 x 4]
Area: 16
Perimeter: 16
Square: true</pre>`,
      starter: J`import java.util.Scanner;

class Rectangle {
    private final int w, h;

    Rectangle(int w, int h) {
        this.w = w;
        this.h = h;
    }

    // TODO: int area(), int perimeter(), boolean isSquare(), String toString()
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Rectangle r = new Rectangle(sc.nextInt(), sc.nextInt());
        System.out.println(r);
        // System.out.println("Area: " + r.area());
        // System.out.println("Perimeter: " + r.perimeter());
        // System.out.println("Square: " + r.isSquare());
    }
}`,
      sol: J`import java.util.Scanner;

class Rectangle {
    private final int w, h;

    Rectangle(int w, int h) {
        this.w = w;
        this.h = h;
    }

    int area() { return w * h; }
    int perimeter() { return 2 * (w + h); }
    boolean isSquare() { return w == h; }

    @Override
    public String toString() { return "Rectangle[" + w + " x " + h + "]"; }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Rectangle r = new Rectangle(sc.nextInt(), sc.nextInt());
        System.out.println(r);
        System.out.println("Area: " + r.area());
        System.out.println("Perimeter: " + r.perimeter());
        System.out.println("Square: " + r.isSquare());
    }
}`, tests: [{ in: '4 4\n', out: 'Rectangle[4 x 4]\nArea: 16\nPerimeter: 16\nSquare: true\n' }, { in: '3 7\n' }],
      hint: '<code>toString()</code> must be <code>public</code>, because it overrides Object\'s public method. Then uncomment the lines in main.' },
    { id: 'm11c2', type: 'code', diff: 'm', title: 'Bank account',
      desc: `<p>Build a <code>BankAccount</code> class with a private balance. Line 1 is the owner's name. Each following line is a command, until <code>END</code>:</p>
<ul><li><code>DEPOSIT x</code> → <code>Deposited x</code>, or <code>Invalid amount</code> if x ≤ 0</li>
<li><code>WITHDRAW x</code> → <code>Withdrew x</code>, <code>Invalid amount</code> if x ≤ 0, or <code>Insufficient funds</code> if x is more than the balance</li>
<li><code>BALANCE</code> → <code>owner: balance</code></li></ul><p>Amounts are whole numbers. The balance starts at 0.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

class BankAccount {
    private final String owner;
    private long balance = 0;

    BankAccount(String owner) { this.owner = owner; }

    String deposit(long x) {
        if (x <= 0) return "Invalid amount";
        balance += x;
        return "Deposited " + x;
    }

    String withdraw(long x) {
        if (x <= 0) return "Invalid amount";
        if (x > balance) return "Insufficient funds";
        balance -= x;
        return "Withdrew " + x;
    }

    String report() { return owner + ": " + balance; }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        BankAccount acc = new BankAccount(sc.nextLine().trim());
        while (sc.hasNext()) {
            String cmd = sc.next();
            if (cmd.equals("END")) break;
            switch (cmd) {
                case "DEPOSIT" -> System.out.println(acc.deposit(sc.nextLong()));
                case "WITHDRAW" -> System.out.println(acc.withdraw(sc.nextLong()));
                case "BALANCE" -> System.out.println(acc.report());
            }
        }
    }
}`, tests: [{ in: 'Rance\nDEPOSIT 500\nWITHDRAW 200\nBALANCE\nWITHDRAW 1000\nDEPOSIT -5\nEND\n', out: 'Deposited 500\nWithdrew 200\nRance: 300\nInsufficient funds\nInvalid amount\n' }, { in: 'Ana Cruz\nBALANCE\nWITHDRAW 0\nDEPOSIT 1\nWITHDRAW 1\nBALANCE\nEND\n' }],
      hint: 'Read commands with <code>sc.next()</code> in a loop and switch on the String. Keep every rule inside the class, so main only prints.' },
    { id: 'm11c3', type: 'code', diff: 'm', title: 'Student ranking',
      desc: `<p>Read n. Each of the next n lines has a name (one word) and 3 integer grades. Create a <code>Student</code> object per line with an <code>average()</code> method. Print each student as <code>name: avg (Passed|Failed)</code>, where avg has 2 decimals and passing is ≥ 75. Finish with <code>Top: name</code> (the first student wins ties).</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

class Student {
    final String name;
    final int[] grades;

    Student(String name, int[] grades) {
        this.name = name;
        this.grades = grades;
    }

    double average() {
        int s = 0;
        for (int g : grades) s += g;
        return s / (double) grades.length;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        Student[] list = new Student[n];
        for (int i = 0; i < n; i++)
            list[i] = new Student(sc.next(), new int[]{sc.nextInt(), sc.nextInt(), sc.nextInt()});
        Student top = list[0];
        for (Student s : list) {
            System.out.printf("%s: %.2f (%s)%n", s.name, s.average(), s.average() >= 75 ? "Passed" : "Failed");
            if (s.average() > top.average()) top = s;
        }
        System.out.println("Top: " + top.name);
    }
}`, tests: [{ in: '3\nRance 90 88 95\nAna 70 72 80\nLeo 95 91 87\n', out: 'Rance: 91.00 (Passed)\nAna: 74.00 (Failed)\nLeo: 91.00 (Passed)\nTop: Rance\n' }, { in: '1\nSolo 75 75 75\n' }, { in: '2\nA 60 61 62\nB 99 98 100\n' }],
      hint: 'Store the Student objects in a <code>Student[]</code>. Use a strict <code>&gt;</code> when updating the top student, so the first one wins a tie.' },
    { id: 'm11c4', type: 'code', diff: 'e', title: 'Auto-numbered tickets',
      desc: `<p>Write a <code>Ticket</code> class with a <code>static</code> counter that gives each new ticket an id: <code>TKT-0001</code>, <code>TKT-0002</code>, and so on. Read n, then n lines of titles. Print each ticket as <code>TKT-0001 | title</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

class Ticket {
    private static int next = 1;
    private final String id, title;

    Ticket(String title) {
        this.id = String.format("TKT-%04d", next++);
        this.title = title;
    }

    @Override
    public String toString() { return id + " | " + title; }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = Integer.parseInt(sc.nextLine().trim());
        for (int i = 0; i < n; i++) System.out.println(new Ticket(sc.nextLine()));
    }
}`, tests: [{ in: '3\nLogin page broken\nAdd dark mode\nFix SQL injection in search\n', out: 'TKT-0001 | Login page broken\nTKT-0002 | Add dark mode\nTKT-0003 | Fix SQL injection in search\n' }, { in: '1\nOnly one\n' }],
      hint: '<code>String.format("TKT-%04d", next++)</code> pads with zeros to 4 digits. Read n with <code>nextLine()</code> to avoid the newline trap.' },
  ]
});

// ===================== MODULE 12 =====================
JQ.push({
  id: 'm12', title: 'Inheritance, Polymorphism & Interfaces', level: 'Medium → Hard',
  lesson: `
${pre`
abstract class Shape {                       // can't be instantiated
    abstract double area();                  // subclasses MUST implement
    String describe() { return getClass().getSimpleName() + " " + String.format("%.2f", area()); }
}
class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}
Shape s = new Circle(2);   // reference type Shape, object type Circle
s.area();                  // runs Circle.area(): dynamic dispatch`}
<ul><li><b><code>extends</code></b> means single inheritance. The subclass gets the parent's members and can <b>override</b> its methods. Annotate overrides with <code>@Override</code> so the compiler catches typos.</li>
<li><b>Polymorphism:</b> the <i>object's</i> real type decides which override runs, not the variable's type.</li>
<li><b><code>super(...)</code></b> calls the parent constructor and must be the first line. The parent's constructor always runs before the child's body.</li>
<li><b>Interfaces</b> (<code>implements</code>) are contracts. A class can implement many. They can have <code>default</code> methods.</li>
<li>Use an <b>abstract class</b> to share code and state, and an <b>interface</b> to share a capability across unrelated classes.</li></ul>`,
  items: [
    { id: 'm12q1', type: 'quiz', diff: 'm', title: 'Dynamic dispatch',
      q: 'What is printed?', code: J`class Animal {
    String speak() { return "..."; }
}
class Dog extends Animal {
    @Override String speak() { return "Woof"; }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Dog();
        System.out.println(a.speak());
    }
}`, expect: 'Woof', options: ['...', 'Woof', 'Compile error: Animal has no Woof', 'ClassCastException'], answer: 1,
      explain: 'Overridden methods are resolved at runtime from the actual object, which is a Dog. The variable type only decides which methods you are allowed to call.' },
    { id: 'm12q2', type: 'quiz', diff: 'm', title: 'Constructor order',
      q: 'What is printed?', code: J`class A {
    A() { System.out.print("A"); }
}
class B extends A {
    B() { System.out.print("B"); }
}
class C extends B {
    C() { System.out.print("C"); }
}

public class Main {
    public static void main(String[] args) {
        new C();
    }
}`, expect: 'ABC', options: ['C', 'CBA', 'ABC', 'AC'], answer: 2,
      explain: 'Each constructor implicitly calls <code>super()</code> first. That runs up the chain to A, and the bodies then complete from the top down: A, B, C.' },
    { id: 'm12q3', type: 'quiz', diff: 'e', title: 'Abstract classes',
      q: 'Does this compile?', code: J`abstract class Shape {
    abstract double area();
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Shape();
    }
}`, expectCompileError: true, options: ['Yes', 'No: Shape is abstract; cannot be instantiated', 'Yes, but area() returns 0', 'Only with a cast'], answer: 1,
      explain: 'An abstract class is incomplete by design. You can declare variables of its type, but you can only create objects of concrete subclasses.' },
    { id: 'm12c1', type: 'code', diff: 'm', title: 'Shapes and polymorphism',
      desc: `<p>Create <code>abstract class Shape</code> with <code>abstract double area()</code>, and the subclasses <code>Circle(r)</code>, <code>Rect(w, h)</code> and <code>Triangle(base, height)</code>. Read n lines such as <code>circle 2</code>, <code>rect 3 4</code>, <code>triangle 6 2</code>. Store them in a <code>Shape[]</code> and print each one as <code>Circle: 12.57</code>, then <code>Total: x</code> (2 decimals).</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

abstract class Shape {
    abstract double area();
    abstract String name();
}

class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    double area() { return Math.PI * r * r; }
    String name() { return "Circle"; }
}

class Rect extends Shape {
    private final double w, h;
    Rect(double w, double h) { this.w = w; this.h = h; }
    double area() { return w * h; }
    String name() { return "Rect"; }
}

class Triangle extends Shape {
    private final double b, h;
    Triangle(double b, double h) { this.b = b; this.h = h; }
    double area() { return 0.5 * b * h; }
    String name() { return "Triangle"; }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        Shape[] shapes = new Shape[n];
        for (int i = 0; i < n; i++) {
            String kind = sc.next();
            shapes[i] = switch (kind) {
                case "circle" -> new Circle(sc.nextDouble());
                case "rect" -> new Rect(sc.nextDouble(), sc.nextDouble());
                default -> new Triangle(sc.nextDouble(), sc.nextDouble());
            };
        }
        double total = 0;
        for (Shape s : shapes) {
            System.out.printf("%s: %.2f%n", s.name(), s.area());
            total += s.area();
        }
        System.out.printf("Total: %.2f%n", total);
    }
}`, tests: [{ in: '3\ncircle 2\nrect 3 4\ntriangle 6 2\n', out: 'Circle: 12.57\nRect: 12.00\nTriangle: 6.00\nTotal: 30.57\n' }, { in: '1\ncircle 0.5\n' }, { in: '2\nrect 1.5 2\ntriangle 3 3\n' }],
      hint: 'The loop that prints never checks the type. Each object knows its own <code>area()</code>, and that is the point of polymorphism.' },
    { id: 'm12c2', type: 'code', diff: 'h', title: 'Payroll system',
      desc: `<p>Write <code>abstract class Employee</code> (name, <code>abstract double pay()</code>), plus <code>FullTime</code> (monthly salary) and <code>PartTime</code> (hourly rate × hours). Overtime rule: a PartTime employee earns 1.5× the rate for hours above 160.</p>
<p>Input: n, then lines <code>FT name salary</code> or <code>PT name rate hours</code>. Print <code>name (FT): 25000.00</code> for each employee, then <code>Total payroll: x</code>, all with 2 decimals.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

abstract class Employee {
    protected final String name;
    Employee(String name) { this.name = name; }
    abstract double pay();
    abstract String type();
}

class FullTime extends Employee {
    private final double salary;
    FullTime(String name, double salary) { super(name); this.salary = salary; }
    double pay() { return salary; }
    String type() { return "FT"; }
}

class PartTime extends Employee {
    private final double rate, hours;
    PartTime(String name, double rate, double hours) { super(name); this.rate = rate; this.hours = hours; }
    double pay() {
        double regular = Math.min(hours, 160), overtime = Math.max(0, hours - 160);
        return regular * rate + overtime * rate * 1.5;
    }
    String type() { return "PT"; }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        double total = 0;
        for (int i = 0; i < n; i++) {
            String t = sc.next();
            Employee e = t.equals("FT") ? new FullTime(sc.next(), sc.nextDouble())
                                        : new PartTime(sc.next(), sc.nextDouble(), sc.nextDouble());
            System.out.printf("%s (%s): %.2f%n", e.name, e.type(), e.pay());
            total += e.pay();
        }
        System.out.printf("Total payroll: %.2f%n", total);
    }
}`, tests: [{ in: '3\nFT Ana 25000\nPT Ben 100 120\nPT Cara 100 170\n', out: 'Ana (FT): 25000.00\nBen (PT): 12000.00\nCara (PT): 17500.00\nTotal payroll: 54500.00\n' }, { in: '1\nPT Dan 80.5 160\n' }, { in: '2\nFT Eve 1\nPT Fay 10 200\n' }],
      hint: 'Pass the name up with <code>super(name)</code>. PartTime overtime is <code>max(0, hours - 160) * rate * 1.5</code>.' },
    { id: 'm12c3', type: 'code', diff: 'm', title: 'Pluggable ciphers (interface)',
      desc: `<p>Define <code>interface Cipher { String encode(String s); }</code> and three implementations:</p><ul><li><code>Reverse</code> reverses the text</li><li><code>Rot13</code> shifts letters by 13, keeping case</li><li><code>Leet</code> replaces a→4, e→3, i→1, o→0, s→5 (lowercase letters only)</li></ul>
<p>Input: line 1 is a comma-separated pipeline such as <code>leet,reverse</code>, line 2 is the text. Apply the ciphers left to right and print the result.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

interface Cipher {
    String encode(String s);
}

class Reverse implements Cipher {
    public String encode(String s) { return new StringBuilder(s).reverse().toString(); }
}

class Rot13 implements Cipher {
    public String encode(String s) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (c >= 'a' && c <= 'z') sb.append((char) ('a' + (c - 'a' + 13) % 26));
            else if (c >= 'A' && c <= 'Z') sb.append((char) ('A' + (c - 'A' + 13) % 26));
            else sb.append(c);
        }
        return sb.toString();
    }
}

class Leet implements Cipher {
    public String encode(String s) {
        return s.replace('a', '4').replace('e', '3').replace('i', '1').replace('o', '0').replace('s', '5');
    }
}

public class Main {
    static Cipher of(String name) {
        return switch (name.trim()) {
            case "reverse" -> new Reverse();
            case "rot13" -> new Rot13();
            default -> new Leet();
        };
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] pipeline = sc.nextLine().split(",");
        String text = sc.nextLine();
        for (String p : pipeline) text = of(p).encode(text);
        System.out.println(text);
    }
}`, tests: [{ in: 'leet,reverse\nhello sir\n', out: 'r15 0ll3h\n' }, { in: 'rot13\nHello, World!\n', out: 'Uryyb, Jbeyq!\n' }, { in: 'rot13,rot13\nround trip\n' }, { in: 'reverse,leet,rot13\nsecret mission\n' }],
      hint: 'Interface methods are implicitly public, so the implementations must declare <code>public String encode</code>. A small factory method that maps names to objects keeps main clean.' },
  ]
});
