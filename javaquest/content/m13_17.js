// ===================== MODULE 13 =====================
JQ.push({
  id: 'm13', title: 'Exceptions', level: 'Medium',
  lesson: `
${pre`
try {
    int q = a / b;                        // may throw ArithmeticException
    int n = Integer.parseInt(text);       // may throw NumberFormatException
} catch (ArithmeticException | NumberFormatException e) {
    System.out.println("Bad input: " + e.getMessage());
} finally {
    System.out.println("always runs");    // cleanup: close files, sockets...
}`}
<ul><li><b>Unchecked</b> (subclasses of <code>RuntimeException</code>): programming errors such as NullPointer, ArrayIndexOutOfBounds, Arithmetic or NumberFormat. You don't have to catch or declare them.</li>
<li><b>Checked</b> (other <code>Exception</code>s such as <code>IOException</code>): the compiler forces you to <code>catch</code> them or declare <code>throws</code>.</li>
<li><code>finally</code> runs whether or not an exception happened, even after <code>return</code>.</li>
<li><b>Custom exceptions:</b> <code>class InsufficientFundsException extends Exception { ... }</code>, then <code>throw new ...</code>.</li>
<li><b>try-with-resources</b> closes things automatically: <code>try (Scanner f = new Scanner(file)) { ... }</code></li></ul>
<p><b>Security habit:</b> never swallow exceptions silently (<code>catch (Exception e) {}</code>). It hides bugs and attacks. Validate input and fail loudly.</p>`,
  items: [
    { id: 'm13q1', type: 'quiz', diff: 'e', title: 'try / catch / finally flow',
      q: 'What is printed?', code: J`public class Main {
    public static void main(String[] args) {
        try {
            System.out.println("A");
            int x = 1 / 0;
            System.out.println("B");
        } catch (ArithmeticException e) {
            System.out.println("C");
        } finally {
            System.out.println("D");
        }
    }
}`, expect: 'A\nC\nD', options: ['A B D', 'A C D', 'A C', 'A D'], answer: 1,
      explain: 'The division throws, so "B" never runs. Control jumps to the matching catch, and then finally always runs.' },
    { id: 'm13q2', type: 'quiz', diff: 'm', title: 'Checked exceptions',
      q: 'Which exception <b>must</b> be caught or declared with <code>throws</code>, or the code won\'t compile?',
      options: ['NullPointerException', 'IOException', 'ArithmeticException', 'IllegalArgumentException'], answer: 1,
      explain: 'IOException is checked: it extends Exception but not RuntimeException. The other three are unchecked RuntimeExceptions.' },
    { id: 'm13q3', type: 'quiz', diff: 'h', title: 'return vs finally',
      q: 'What is printed?', code: J`public class Main {
    static int f() {
        try {
            return 1;
        } finally {
            System.out.println("cleanup");
        }
    }

    public static void main(String[] args) {
        System.out.println(f());
    }
}`, expect: 'cleanup\n1', options: ['1', 'cleanup then 1', '1 then cleanup', 'Compile error'], answer: 1,
      explain: 'The return value 1 is computed, then finally runs (printing "cleanup") before the method actually returns. Only then does main print 1.' },
    { id: 'm13c1', type: 'code', diff: 'e', title: 'Safe division',
      desc: `<p>Read n, then n lines with two integers a and b. Print <code>a / b</code> as integer division. Catch <code>ArithmeticException</code> and print <code>Error: division by zero</code> instead. Use try/catch, not an if.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            int a = sc.nextInt(), b = sc.nextInt();
            try {
                System.out.println(a / b);
            } catch (ArithmeticException e) {
                System.out.println("Error: division by zero");
            }
        }
    }
}`, tests: [{ in: '3\n10 2\n5 0\n-9 4\n', out: '5\nError: division by zero\n-2\n' }, { in: '1\n0 0\n' }],
      hint: 'Put the try/catch <i>inside</i> the loop, so one bad line doesn\'t stop the rest.' },
    { id: 'm13c2', type: 'code', diff: 'm', title: 'Parse the numbers',
      desc: `<p>Read one line of space-separated tokens. Sum every token that parses as an int with <code>Integer.parseInt</code>. Count the ones that throw <code>NumberFormatException</code>.</p><pre class="io">Input: 10 abc 5 3.5 -2 0x1F
Sum: 13
Invalid: 3</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.hasNextLine() ? sc.nextLine().trim() : "";
        long sum = 0;
        int bad = 0;
        if (!line.isEmpty()) {
            for (String tok : line.split("\\s+")) {
                try {
                    sum += Integer.parseInt(tok);
                } catch (NumberFormatException e) {
                    bad++;
                }
            }
        }
        System.out.println("Sum: " + sum);
        System.out.println("Invalid: " + bad);
    }
}`, tests: [{ in: '10 abc 5 3.5 -2 0x1F\n', out: 'Sum: 13\nInvalid: 3\n' }, { in: '99999999999 1\n' }, { in: '+7 -0 007\n' }],
      hint: 'parseInt rejects decimals, hex prefixes, and values that are out of int range (try 99999999999). It does accept a leading + or -.' },
    { id: 'm13c3', type: 'code', diff: 'h', title: 'Custom exception',
      desc: `<p>Create <code>class InsufficientFundsException extends Exception</code> whose message is <code>Need X more</code> (X is the shortfall). A <code>Wallet</code> has <code>void spend(int amt) throws InsufficientFundsException</code>.</p><p>Input: the starting balance, n, then n amounts. For each amount, print <code>Spent X, left Y</code> or catch the exception and print <code>Declined: Need X more</code>.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

class InsufficientFundsException extends Exception {
    InsufficientFundsException(int shortBy) {
        super("Need " + shortBy + " more");
    }
}

class Wallet {
    private int balance;
    Wallet(int balance) { this.balance = balance; }

    void spend(int amt) throws InsufficientFundsException {
        if (amt > balance) throw new InsufficientFundsException(amt - balance);
        balance -= amt;
    }

    int getBalance() { return balance; }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Wallet w = new Wallet(sc.nextInt());
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            int amt = sc.nextInt();
            try {
                w.spend(amt);
                System.out.println("Spent " + amt + ", left " + w.getBalance());
            } catch (InsufficientFundsException e) {
                System.out.println("Declined: " + e.getMessage());
            }
        }
    }
}`, tests: [{ in: '100\n3\n30 80 70\n', out: 'Spent 30, left 70\nDeclined: Need 10 more\nSpent 70, left 0\n' }, { in: '0\n2\n1 0\n' }],
      hint: 'Call <code>super(message)</code> in the exception\'s constructor so <code>getMessage()</code> returns it. Because it extends Exception (checked), spend must declare <code>throws</code>.' },
  ]
});

// ===================== MODULE 14 =====================
JQ.push({
  id: 'm14', title: 'Collections Framework', level: 'Medium → Hard',
  lesson: `
<table class="t"><tr><th>Need</th><th>Use</th><th>Notes</th></tr>
<tr><td>Resizable list</td><td><code>ArrayList&lt;T&gt;</code></td><td>get/set O(1); add at end amortised O(1)</td></tr>
<tr><td>Key → value</td><td><code>HashMap&lt;K,V&gt;</code></td><td>O(1) average, no ordering</td></tr>
<tr><td>Sorted keys</td><td><code>TreeMap&lt;K,V&gt;</code></td><td>O(log n), iterates in key order</td></tr>
<tr><td>Unique items</td><td><code>HashSet</code> / <code>TreeSet</code></td><td>duplicates are ignored</td></tr>
<tr><td>Stack / queue</td><td><code>ArrayDeque&lt;T&gt;</code></td><td><code>push/pop/peek</code> or <code>offer/poll</code></td></tr></table>
${pre`
Map<String, Integer> count = new TreeMap<>();
for (String w : words) count.merge(w, 1, Integer::sum);   // or getOrDefault(w,0)+1
for (Map.Entry<String, Integer> e : count.entrySet())
    System.out.println(e.getKey() + ": " + e.getValue());`}
<ul><li>Generics take <b>object</b> types: <code>List&lt;Integer&gt;</code>, not <code>List&lt;int&gt;</code>. Autoboxing converts between the two for you.</li>
<li><b>Trap:</b> on a <code>List&lt;Integer&gt;</code>, <code>remove(1)</code> removes <i>index</i> 1. Use <code>remove(Integer.valueOf(1))</code> to remove the value 1.</li>
<li>Program to interfaces: <code>List&lt;String&gt; l = new ArrayList&lt;&gt;();</code></li></ul>`,
  items: [
    { id: 'm14q1', type: 'quiz', diff: 'm', title: 'remove(int) trap',
      q: 'What is printed?', code: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>(List.of(10, 20, 30));
        list.remove(1);
        System.out.println(list);
    }
}`, expect: '[10, 30]', options: ['[20, 30]', '[10, 30]', '[10, 20, 30]', 'Exception'], answer: 1,
      explain: '<code>remove(int index)</code> beats <code>remove(Object)</code> because an int literal matches it exactly. Index 1 holds 20.' },
    { id: 'm14q2', type: 'quiz', diff: 'e', title: 'Same key twice',
      q: 'What is printed?', code: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> m = new HashMap<>();
        m.put("a", 1);
        m.put("a", 2);
        System.out.println(m.size() + " " + m.get("a"));
    }
}`, expect: '1 2', options: ['2 1', '1 2', '2 2', '1 1'], answer: 1,
      explain: 'Keys are unique. A second <code>put</code> with the same key replaces the value.' },
    { id: 'm14q3', type: 'quiz', diff: 'e', title: 'Sets ignore duplicates',
      q: 'What is printed?', code: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Set<String> s = new TreeSet<>(List.of("b", "a", "b", "c", "a"));
        System.out.println(s.size() + " " + s);
    }
}`, expect: '3 [a, b, c]', options: ['5 [b, a, b, c, a]', '3 [b, a, c]', '3 [a, b, c]', '2 [a, b]'], answer: 2,
      explain: 'A Set keeps one copy of each element, and a TreeSet also keeps them sorted.' },
    { id: 'm14c1', type: 'code', diff: 'm', title: 'Word frequency',
      desc: `<p>Read all the input text (it may span several lines). Lowercase it, treat any run of non-letters as a separator, and print <code>word: count</code> in alphabetical order.</p>`,
      starter: SC,
      sol: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        StringBuilder all = new StringBuilder();
        while (sc.hasNextLine()) all.append(sc.nextLine()).append(' ');
        Map<String, Integer> freq = new TreeMap<>();
        for (String w : all.toString().toLowerCase().split("[^a-z]+"))
            if (!w.isEmpty()) freq.merge(w, 1, Integer::sum);
        for (Map.Entry<String, Integer> e : freq.entrySet())
            System.out.println(e.getKey() + ": " + e.getValue());
    }
}`, tests: [{ in: 'The cat and the hat.\nThe END!\n', out: 'and: 1\ncat: 1\nend: 1\nhat: 1\nthe: 3\n' }, { in: 'to be, or not to be: that is the question\n' }],
      hint: '<code>split("[^a-z]+")</code> splits on runs of non-letters. A TreeMap iterates in sorted key order, so you don\'t need to sort.' },
    { id: 'm14c2', type: 'code', diff: 'e', title: 'Unique and sorted',
      desc: `<p>Read n and n integers. Print the distinct values in ascending order, space-separated, then <code>Distinct: k</code>.</p>`,
      starter: SC,
      sol: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        TreeSet<Integer> set = new TreeSet<>();
        for (int i = 0; i < n; i++) set.add(sc.nextInt());
        StringJoiner sj = new StringJoiner(" ");
        for (int x : set) sj.add(String.valueOf(x));
        System.out.println(sj);
        System.out.println("Distinct: " + set.size());
    }
}`, tests: [{ in: '7\n5 3 5 1 3 9 1\n', out: '1 3 5 9\nDistinct: 4\n' }, { in: '1\n-4\n' }],
      hint: 'A <code>TreeSet</code> handles both deduplication and sorting. <code>StringJoiner</code> handles the separators.' },
    { id: 'm14c3', type: 'code', diff: 'h', title: 'Bracket matcher',
      desc: `<p>Read a line. Check that every <code>( [ {</code> is closed by the matching <code>) ] }</code> in the correct order. Ignore all other characters. Print <code>Balanced</code> or <code>Not balanced</code>.</p>`,
      starter: SC,
      sol: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        Deque<Character> stack = new ArrayDeque<>();
        boolean ok = true;
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') stack.push(c);
            else if (c == ')' || c == ']' || c == '}') {
                char want = c == ')' ? '(' : c == ']' ? '[' : '{';
                if (stack.isEmpty() || stack.pop() != want) { ok = false; break; }
            }
        }
        System.out.println(ok && stack.isEmpty() ? "Balanced" : "Not balanced");
    }
}`, tests: [{ in: 'if (a[i] == b) { run(); }\n', out: 'Balanced\n' }, { in: '([)]\n', out: 'Not balanced\n' }, { in: '((\n' }, { in: ')(\n' }, { in: 'no brackets\n' }],
      hint: 'Push openers onto a stack. On a closer, the top of the stack must be its partner. At the end the stack must be empty.' },
    { id: 'm14c4', type: 'code', diff: 'm', title: 'Phonebook',
      desc: `<p>Process commands until <code>END</code>:</p><ul><li><code>ADD name number</code> → <code>Saved name</code> (overwrites an existing entry)</li><li><code>FIND name</code> → the number, or <code>Not found</code></li><li><code>DELETE name</code> → <code>Deleted name</code> or <code>Not found</code></li><li><code>LIST</code> → each <code>name: number</code> sorted by name, or <code>Empty</code></li></ul>`,
      starter: SC,
      sol: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        TreeMap<String, String> book = new TreeMap<>();
        while (sc.hasNext()) {
            String cmd = sc.next();
            switch (cmd) {
                case "ADD" -> {
                    String name = sc.next();
                    book.put(name, sc.next());
                    System.out.println("Saved " + name);
                }
                case "FIND" -> System.out.println(book.getOrDefault(sc.next(), "Not found"));
                case "DELETE" -> {
                    String name = sc.next();
                    System.out.println(book.remove(name) != null ? "Deleted " + name : "Not found");
                }
                case "LIST" -> {
                    if (book.isEmpty()) System.out.println("Empty");
                    for (var e : book.entrySet()) System.out.println(e.getKey() + ": " + e.getValue());
                }
                case "END" -> { return; }
            }
        }
    }
}`, tests: [{ in: 'ADD rance 0917\nADD ana 0920\nFIND rance\nFIND leo\nLIST\nDELETE ana\nDELETE ana\nEND\n', out: 'Saved rance\nSaved ana\n0917\nNot found\nana: 0920\nrance: 0917\nDeleted ana\nNot found\n' }, { in: 'LIST\nADD x 1\nADD x 2\nFIND x\nEND\n' }],
      hint: '<code>map.remove(key)</code> returns the old value, or null if the key wasn\'t there. That gives you the Deleted/Not found answer directly.' },
    { id: 'm14c5', type: 'code', diff: 'm', title: 'Ticket queue',
      desc: `<p>Simulate a service counter with a queue. Commands until <code>END</code>:</p><ul><li><code>JOIN name</code> → <code>name joined (position p)</code></li><li><code>SERVE</code> → <code>Serving name</code> or <code>Queue empty</code></li><li><code>SIZE</code> → <code>Waiting: k</code></li></ul>`,
      starter: SC,
      sol: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Queue<String> q = new ArrayDeque<>();
        while (sc.hasNext()) {
            String cmd = sc.next();
            if (cmd.equals("END")) break;
            if (cmd.equals("JOIN")) {
                String name = sc.next();
                q.offer(name);
                System.out.println(name + " joined (position " + q.size() + ")");
            } else if (cmd.equals("SERVE")) {
                String s = q.poll();
                System.out.println(s == null ? "Queue empty" : "Serving " + s);
            } else if (cmd.equals("SIZE")) {
                System.out.println("Waiting: " + q.size());
            }
        }
    }
}`, tests: [{ in: 'JOIN ana\nJOIN ben\nSERVE\nJOIN cy\nSIZE\nSERVE\nSERVE\nSERVE\nEND\n', out: 'ana joined (position 1)\nben joined (position 2)\nServing ana\ncy joined (position 2)\nWaiting: 2\nServing ben\nServing cy\nQueue empty\n' }],
      hint: '<code>offer</code> adds to the back and <code>poll</code> removes from the front, returning null when the queue is empty.' },
  ]
});

// ===================== MODULE 15 =====================
JQ.push({
  id: 'm15', title: 'Sorting, Searching & Algorithms', level: 'Medium → Hard',
  lesson: `
<p><b>Big-O</b> describes how work grows with input size n. Two nested loops over n items are O(n²), and halving the search range each step is O(log n).</p>
<table class="t"><tr><th>Algorithm</th><th>Time</th><th>Idea</th></tr>
<tr><td>Bubble sort</td><td>O(n²)</td><td>swap adjacent pairs that are out of order; repeat until a pass has no swaps</td></tr>
<tr><td>Selection sort</td><td>O(n²)</td><td>find the minimum of the unsorted part and swap it to the front</td></tr>
<tr><td>Binary search</td><td>O(log n)</td><td>needs <b>sorted</b> data; compare with the middle and discard half</td></tr>
<tr><td>Two pointers</td><td>O(n)</td><td>two indexes walking a sorted array or a window</td></tr>
<tr><td>Sieve of Eratosthenes</td><td>O(n log log n)</td><td>cross out the multiples of each prime</td></tr></table>
${pre`
int lo = 0, hi = a.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;     // avoids int overflow of (lo+hi)
    if (a[mid] == key) return mid;
    if (a[mid] < key) lo = mid + 1; else hi = mid - 1;
}
return -1;`}
<p>In real code use <code>Arrays.sort</code> and <code>Collections.sort</code>. You write these algorithms by hand to <i>understand</i> them, and because interviews and CTFs test that.</p>`,
  items: [
    { id: 'm15q1', type: 'quiz', diff: 'e', title: 'Binary search precondition',
      q: 'Binary search works correctly only when…', options: ['the array has an even length', 'the array is sorted', 'all values are positive', 'the array is smaller than 1000 elements'], answer: 1,
      explain: 'Discarding half the range is only valid if everything left of mid is ≤ and everything right is ≥, which is exactly what sorted order guarantees.' },
    { id: 'm15q2', type: 'quiz', diff: 'm', title: 'Count the work',
      q: 'How many times does <code>count++</code> run when n = 8?', code: J`public class Main {
    public static void main(String[] args) {
        int n = 8, count = 0;
        for (int i = 1; i < n; i *= 2)
            for (int j = 0; j < n; j++)
                count++;
        System.out.println(count);
    }
}`, expect: '24', options: ['64', '24', '32', '8'], answer: 1,
      explain: 'The outer loop runs for i = 1, 2, 4 (3 times, which is log₂8). The inner loop runs 8 times each, so the total is 24. That is O(n log n).' },
    { id: 'm15c1', type: 'code', diff: 'm', title: 'Bubble sort trace',
      desc: `<p>Read n and n integers. Run bubble sort (ascending, adjacent swaps, left to right). After every pass that made <b>at least one swap</b>, print the array. Stop when a pass makes no swaps. If the input is already sorted, print <code>Already sorted</code>.</p><pre class="io">Input: 4 / 3 1 4 2
1 3 2 4
1 2 3 4</pre>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static String join(int[] a) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < a.length; i++) sb.append(i == 0 ? "" : " ").append(a[i]);
        return sb.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        boolean any = false;
        for (int pass = 0; pass < n - 1; pass++) {
            boolean swapped = false;
            for (int j = 0; j < n - 1 - pass; j++) {
                if (a[j] > a[j + 1]) {
                    int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                    swapped = true;
                }
            }
            if (!swapped) break;
            any = true;
            System.out.println(join(a));
        }
        if (!any) System.out.println("Already sorted");
    }
}`, tests: [{ in: '4\n3 1 4 2\n', out: '1 3 2 4\n1 2 3 4\n' }, { in: '3\n1 2 3\n', out: 'Already sorted\n' }, { in: '5\n5 4 3 2 1\n' }, { in: '1\n7\n' }],
      hint: 'After pass k, the largest k elements are already in place, so the inner loop can stop at <code>n - 1 - pass</code>.' },
    { id: 'm15c2', type: 'code', diff: 'm', title: 'Binary search',
      desc: `<p>Read n and n <b>sorted, distinct</b> integers, then q and q queries. For each query, print its index or <code>-1</code>. Write the binary search yourself.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static int search(int[] a, int key) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == key) return mid;
            if (a[mid] < key) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) System.out.println(search(a, sc.nextInt()));
    }
}`, tests: [{ in: '6\n2 5 8 12 16 23\n3\n12\n2\n7\n', out: '3\n0\n-1\n' }, { in: '1\n5\n2\n5\n6\n' }, { in: '5\n-10 -3 0 4 99\n2\n99\n-10\n' }],
      hint: 'Use <code>lo &lt;= hi</code> as the loop condition, and move to <code>mid ± 1</code> so the range always shrinks.' },
    { id: 'm15c3', type: 'code', diff: 'm', title: 'Selection sort trace',
      desc: `<p>Read n and n integers. Run selection sort (ascending). For each of the n−1 passes, find the minimum of the unsorted part, swap it into position, and print the array, even if nothing moved.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        for (int i = 0; i < n - 1; i++) {
            int min = i;
            for (int j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;
            int t = a[i]; a[i] = a[min]; a[min] = t;
            StringBuilder sb = new StringBuilder();
            for (int k = 0; k < n; k++) sb.append(k == 0 ? "" : " ").append(a[k]);
            System.out.println(sb);
        }
    }
}`, tests: [{ in: '4\n29 10 14 37\n', out: '10 29 14 37\n10 14 29 37\n10 14 29 37\n' }, { in: '5\n5 1 4 2 3\n' }],
      hint: 'Pass i searches indexes i..n−1 for the minimum, then swaps it into index i.' },
    { id: 'm15c4', type: 'code', diff: 'm', title: 'Two sum',
      desc: `<p>Read n, n integers and a target. Print the indexes <code>i j</code> (i &lt; j) of the first pair that adds up to the target: smallest j first, then smallest i. Print <code>None</code> if no pair exists. Aim for O(n) with a HashMap.</p>`,
      starter: SC,
      sol: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        long target = sc.nextLong();
        Map<Long, Integer> firstIndex = new HashMap<>();
        for (int j = 0; j < n; j++) {
            Integer i = firstIndex.get(target - a[j]);
            if (i != null) {
                System.out.println(i + " " + j);
                return;
            }
            firstIndex.putIfAbsent((long) a[j], j);
        }
        System.out.println("None");
    }
}`, tests: [{ in: '5\n2 7 11 15 1\n9\n', out: '0 1\n' }, { in: '4\n3 3 4 2\n6\n', out: '0 1\n' }, { in: '3\n1 2 3\n100\n', out: 'None\n' }, { in: '6\n5 1 4 3 2 4\n8\n' }],
      hint: 'Walk j left to right. Look up <code>target - a[j]</code> among the values you\'ve already seen. Store only the first index of each value so i is as small as possible.' },
    { id: 'm15c5', type: 'code', diff: 'm', title: 'Longest increasing run',
      desc: `<p>Read n and n integers. Find the longest contiguous <b>strictly increasing</b> run. If there's a tie, take the first one. Print <code>Length: L</code> and then the run's values.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int bestStart = 0, bestLen = 1, start = 0;
        for (int i = 1; i < n; i++) {
            if (a[i] <= a[i - 1]) start = i;
            if (i - start + 1 > bestLen) {
                bestLen = i - start + 1;
                bestStart = start;
            }
        }
        System.out.println("Length: " + bestLen);
        StringBuilder sb = new StringBuilder();
        for (int i = bestStart; i < bestStart + bestLen; i++) sb.append(i == bestStart ? "" : " ").append(a[i]);
        System.out.println(sb);
    }
}`, tests: [{ in: '8\n5 1 2 3 2 4 6 8\n', out: 'Length: 4\n2 4 6 8\n' }, { in: '4\n4 3 2 1\n', out: 'Length: 1\n4\n' }, { in: '6\n1 2 2 3 4 0\n' }],
      hint: 'Track where the current run started. When the run breaks (<code>a[i] &lt;= a[i-1]</code>), reset start to i.' },
    { id: 'm15c6', type: 'code', diff: 'm', title: 'Merge two sorted arrays',
      desc: `<p>Read n and a sorted array A, then m and a sorted array B. Print the merged sorted array in O(n + m), without sorting again.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static int[] read(Scanner sc) {
        int[] a = new int[sc.nextInt()];
        for (int i = 0; i < a.length; i++) a[i] = sc.nextInt();
        return a;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] a = read(sc), b = read(sc);
        int i = 0, j = 0;
        StringBuilder sb = new StringBuilder();
        while (i < a.length || j < b.length) {
            int v = (j >= b.length || (i < a.length && a[i] <= b[j])) ? a[i++] : b[j++];
            sb.append(sb.length() == 0 ? "" : " ").append(v);
        }
        System.out.println(sb);
    }
}`, tests: [{ in: '3\n1 4 9\n4\n2 3 10 11\n', out: '1 2 3 4 9 10 11\n' }, { in: '0\n\n2\n5 6\n' }, { in: '2\n1 1\n2\n1 1\n' }],
      hint: 'Two pointers. Take the smaller front element. When one array runs out, copy the rest of the other.' },
    { id: 'm15c7', type: 'code', diff: 'm', title: 'Sieve of Eratosthenes',
      desc: `<p>Read n (2 ≤ n ≤ 1,000,000). Print <code>Count: k</code> (the number of primes ≤ n), then <code>Last: p</code> (the largest of them). Use a sieve: trial division is too slow here.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        boolean[] composite = new boolean[n + 1];
        int count = 0, last = 2;
        for (int i = 2; i <= n; i++) {
            if (composite[i]) continue;
            count++;
            last = i;
            for (long j = (long) i * i; j <= n; j += i) composite[(int) j] = true;
        }
        System.out.println("Count: " + count);
        System.out.println("Last: " + last);
    }
}`, tests: [{ in: '30\n', out: 'Count: 10\nLast: 29\n' }, { in: '2\n' }, { in: '1000000\n' }],
      hint: 'For each prime i, cross out i², i² + i, … (smaller multiples were already crossed out by smaller primes). Use long for i * i.' },
  ]
});

// ===================== MODULE 16 =====================
JQ.push({
  id: 'm16', title: 'Modern Java: Lambdas, Streams & Records', level: 'Hard',
  lesson: `
<p>Since Java 8, functions can be passed around as <b>lambdas</b>: <code>(a, b) -&gt; a + b</code>. A <b>method reference</b> such as <code>String::length</code> is shorthand for a lambda.</p>
${pre`
record Player(String name, int score) {}       // Java 16+: immutable data class
List<Player> ps = List.of(new Player("ana", 90), new Player("ben", 72));

List<String> top = ps.stream()
        .filter(p -> p.score() >= 75)              // keep some
        .sorted(Comparator.comparingInt(Player::score).reversed())
        .map(Player::name)                         // transform
        .toList();                                 // collect (Java 16+)

int total = ps.stream().mapToInt(Player::score).sum();`}
<ul><li><b>Streams</b> are lazy pipelines: source → intermediate ops (filter/map/sorted) → one terminal op (toList, count, sum, collect).</li>
<li><b>Records</b> generate the constructor, accessors (<code>name()</code>), equals/hashCode and toString for you.</li>
<li><b>Comparators</b> compose: <code>Comparator.comparing(Player::score).reversed().thenComparing(Player::name)</code></li>
<li><code>var</code> (Java 10+) infers local variable types: <code>var map = new HashMap&lt;String, Integer&gt;();</code></li></ul>`,
  items: [
    { id: 'm16q1', type: 'quiz', diff: 'm', title: 'Stream pipeline',
      q: 'What is printed?', code: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> r = List.of(5, 2, 8, 1, 9, 4).stream()
                .filter(x -> x % 2 == 0)
                .map(x -> x * 10)
                .sorted()
                .toList();
        System.out.println(r);
    }
}`, expect: '[20, 40, 80]', options: ['[20, 80, 40]', '[20, 40, 80]', '[50, 20, 80, 10, 90, 40]', '[2, 4, 8]'], answer: 1,
      explain: 'filter keeps 2, 8 and 4. map gives 20, 80 and 40. sorted gives [20, 40, 80].' },
    { id: 'm16q2', type: 'quiz', diff: 'm', title: 'Records',
      q: 'What is printed?', code: J`public class Main {
    record Point(int x, int y) {}

    public static void main(String[] args) {
        Point a = new Point(1, 2), b = new Point(1, 2);
        System.out.println(a.equals(b) + " " + a);
    }
}`, expect: 'true Point[x=1, y=2]', options: ['false Point@1b6d3586', 'true Point[x=1, y=2]', 'true (1, 2)', 'Compile error: no constructor'], answer: 1,
      explain: 'Records generate equals() based on their components and a readable toString(). Two records with the same values are equal.' },
    { id: 'm16c1', type: 'code', diff: 'h', title: 'Leaderboard with streams',
      desc: `<p>Read n lines of <code>name score</code>. Using a <code>record</code> and streams, print:</p><ol><li>the top 3 players by score (descending, ties broken by name A→Z) as <code>1. name (score)</code></li><li><code>Average: x.xx</code></li><li><code>Above average: k</code> (strictly above)</li></ol><p>If there are fewer than 3 players, list all of them.</p>`,
      starter: J`import java.util.*;
import java.util.stream.*;

public class Main {
    record Player(String name, int score) {}

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Player> players = new ArrayList<>();
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) players.add(new Player(sc.next(), sc.nextInt()));
        // Write your stream code here

    }
}`,
      sol: J`import java.util.*;
import java.util.stream.*;

public class Main {
    record Player(String name, int score) {}

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Player> players = new ArrayList<>();
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) players.add(new Player(sc.next(), sc.nextInt()));

        List<Player> top = players.stream()
                .sorted(Comparator.comparingInt(Player::score).reversed().thenComparing(Player::name))
                .limit(3)
                .toList();
        for (int i = 0; i < top.size(); i++)
            System.out.println((i + 1) + ". " + top.get(i).name() + " (" + top.get(i).score() + ")");

        double avg = players.stream().mapToInt(Player::score).average().orElse(0);
        System.out.printf("Average: %.2f%n", avg);
        System.out.println("Above average: " + players.stream().filter(p -> p.score() > avg).count());
    }
}`, tests: [{ in: '5\nana 90\nben 72\ncy 90\ndee 85\neli 60\n', out: '1. ana (90)\n2. cy (90)\n3. dee (85)\nAverage: 79.40\nAbove average: 3\n' }, { in: '2\nzed 10\namy 10\n' }],
      hint: '<code>Comparator.comparingInt(Player::score).reversed().thenComparing(Player::name)</code>, then <code>.limit(3)</code>. <code>mapToInt(...).average()</code> returns an OptionalDouble.' },
    { id: 'm16c2', type: 'code', diff: 'h', title: 'Group by length',
      desc: `<p>Read a line of words (letters only, separated by spaces). Lowercase them and remove duplicates. Group the words by length, with lengths ascending and the words in each group sorted A→Z. Print <code>len: w1, w2</code>. Use <code>Collectors.groupingBy</code> with a <code>TreeMap</code>.</p>`,
      starter: J`import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] words = sc.nextLine().trim().toLowerCase().split("\\s+");
        // Write your code here

    }
}`,
      sol: J`import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] words = sc.nextLine().trim().toLowerCase().split("\\s+");
        Map<Integer, TreeSet<String>> groups = Arrays.stream(words)
                .collect(Collectors.groupingBy(String::length, TreeMap::new,
                        Collectors.toCollection(TreeSet::new)));
        groups.forEach((len, set) -> System.out.println(len + ": " + String.join(", ", set)));
    }
}`, tests: [{ in: 'the quick brown fox jumps over the lazy dog\n', out: '3: dog, fox, the\n4: lazy, over\n5: brown, jumps, quick\n' }, { in: 'Java java JAVA is fun\n' }],
      hint: '<code>groupingBy(classifier, mapFactory, downstream)</code>. Use <code>TreeMap::new</code> for sorted keys and <code>toCollection(TreeSet::new)</code> for sorted, unique words.' },
  ]
});

// ===================== MODULE 17 =====================
JQ.push({
  id: 'm17', title: 'Practical & Security Projects', level: 'Hard',
  lesson: `
<p>These projects combine everything: parsing input, collections, classes and careful edge cases. Several are modelled on <b>CTF</b> and <b>blue-team</b> tasks: log triage, encodings, and XOR crypto.</p>
<table class="t"><tr><th>Tool</th><th>Java API</th></tr>
<tr><td>Hex</td><td><code>String.format("%02x", b)</code>, <code>Integer.parseInt(h, 16)</code>, <code>HexFormat.of()</code> (17+)</td></tr>
<tr><td>Base64</td><td><code>Base64.getDecoder().decode(s)</code>, <code>getEncoder().encodeToString(bytes)</code></td></tr>
<tr><td>Bytes ↔ text</td><td><code>s.getBytes(StandardCharsets.UTF_8)</code>, <code>new String(bytes, UTF_8)</code></td></tr>
<tr><td>XOR</td><td><code>(byte) (b ^ key)</code>. XOR with the same key twice gives back the original</td></tr></table>
${pre`
byte[] data = Base64.getDecoder().decode("SGk=");
System.out.println(new String(data, StandardCharsets.UTF_8));   // Hi
int b = Integer.parseInt("4a", 16);                              // 74 = 'J'`}
<p><b>Mindset:</b> validate every input, handle malformed data without crashing (catch <code>IllegalArgumentException</code> from decoders), and keep the output exact. Defensive parsing is a large part of writing secure software.</p>`,
  items: [
    { id: 'm17c1', type: 'code', diff: 'h', title: 'Failed-login log analyzer',
      desc: `<p>Read n, then n log lines <code>HH:MM:SS IP STATUS</code> (STATUS is <code>OK</code> or <code>FAIL</code>). Print the fail count for every IP with at least one FAIL, sorted by IP as a <b>string</b>, as <code>IP: k fail(s)</code>. Then print <code>Suspicious: ip1, ip2</code> (IPs with 3 or more FAILs, same order) or <code>Suspicious: none</code>.</p>`,
      starter: SC,
      sol: J`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        TreeMap<String, Integer> fails = new TreeMap<>();
        for (int i = 0; i < n; i++) {
            sc.next();                       // time (unused)
            String ip = sc.next(), status = sc.next();
            if (status.equals("FAIL")) fails.merge(ip, 1, Integer::sum);
        }
        List<String> sus = new ArrayList<>();
        for (var e : fails.entrySet()) {
            System.out.println(e.getKey() + ": " + e.getValue() + " fail(s)");
            if (e.getValue() >= 3) sus.add(e.getKey());
        }
        System.out.println("Suspicious: " + (sus.isEmpty() ? "none" : String.join(", ", sus)));
    }
}`, tests: [{ in: '7\n10:00:01 10.0.0.5 FAIL\n10:00:02 10.0.0.5 FAIL\n10:00:03 192.168.1.9 OK\n10:00:04 10.0.0.5 FAIL\n10:00:05 172.16.0.2 FAIL\n10:00:06 10.0.0.5 OK\n10:00:07 172.16.0.2 OK\n', out: '10.0.0.5: 3 fail(s)\n172.16.0.2: 1 fail(s)\nSuspicious: 10.0.0.5\n' }, { in: '2\n01:00:00 1.1.1.1 OK\n01:00:01 8.8.8.8 OK\n' }, { in: '6\n0 9.9.9.9 FAIL\n0 9.9.9.9 FAIL\n0 9.9.9.9 FAIL\n0 10.1.1.1 FAIL\n0 10.1.1.1 FAIL\n0 10.1.1.1 FAIL\n' }],
      hint: 'A <code>TreeMap&lt;String,Integer&gt;</code> plus <code>merge(ip, 1, Integer::sum)</code>. Remember that string order puts "10.1.1.1" before "9.9.9.9".' },
    { id: 'm17c2', type: 'code', diff: 'm', title: 'Hex encoder / decoder',
      desc: `<p>Line 1 is <code>ENC</code> or <code>DEC</code>. Line 2 is the data. ENC prints the UTF-8 bytes of the text as lowercase hex. DEC turns hex back into text. If DEC gets an odd length or a non-hex character, print <code>Invalid hex</code>.</p><pre class="io">ENC / Hi!  →  486921</pre>`,
      starter: SC,
      sol: J`import java.nio.charset.StandardCharsets;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String mode = sc.nextLine().trim();
        String data = sc.hasNextLine() ? sc.nextLine() : "";
        if (mode.equals("ENC")) {
            StringBuilder sb = new StringBuilder();
            for (byte b : data.getBytes(StandardCharsets.UTF_8)) sb.append(String.format("%02x", b));
            System.out.println(sb);
        } else {
            String h = data.trim();
            if (h.length() % 2 != 0 || !h.matches("[0-9a-fA-F]*")) {
                System.out.println("Invalid hex");
                return;
            }
            byte[] out = new byte[h.length() / 2];
            for (int i = 0; i < out.length; i++)
                out[i] = (byte) Integer.parseInt(h.substring(2 * i, 2 * i + 2), 16);
            System.out.println(new String(out, StandardCharsets.UTF_8));
        }
    }
}`, tests: [{ in: 'ENC\nHi!\n', out: '486921\n' }, { in: 'DEC\n666c61677b6865785f69735f656173797d\n', out: 'flag{hex_is_easy}\n' }, { in: 'DEC\n4A6176\n' }, { in: 'DEC\nabc\n', out: 'Invalid hex\n' }, { in: 'DEC\nzz11\n' }, { in: 'ENC\nASU Kalibo\n' }],
      hint: 'Format each byte with <code>%02x</code>. Note that <code>%02x</code> of a negative byte still prints two digits. Decode each pair with <code>Integer.parseInt(pair, 16)</code>.' },
    { id: 'm17c3', type: 'code', diff: 'h', title: 'Single-byte XOR brute force',
      desc: `<p>A flag was XOR-encrypted with a single unknown key byte (0–255). You get the ciphertext as hex. Try every key and find the one whose plaintext starts with <code>flag{</code>.</p><p>Print <code>Key: 0x2a</code> (2 lowercase hex digits) and <code>Plaintext: ...</code>. If no key works, print <code>No key found</code>.</p><p>This is the classic first crypto challenge in many CTFs.</p>`,
      starter: SC,
      sol: J`import java.nio.charset.StandardCharsets;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String hex = sc.next().trim();
        byte[] ct = new byte[hex.length() / 2];
        for (int i = 0; i < ct.length; i++)
            ct[i] = (byte) Integer.parseInt(hex.substring(2 * i, 2 * i + 2), 16);
        for (int key = 0; key < 256; key++) {
            byte[] pt = new byte[ct.length];
            for (int i = 0; i < ct.length; i++) pt[i] = (byte) (ct[i] ^ key);
            String s = new String(pt, StandardCharsets.ISO_8859_1);
            if (s.startsWith("flag{")) {
                System.out.printf("Key: 0x%02x%n", key);
                System.out.println("Plaintext: " + s);
                return;
            }
        }
        System.out.println("No key found");
    }
}`, tests: [{ in: '4c464b4d5152455875435975584f5c4f58594348464f57\n', out: 'Key: 0x2a\nPlaintext: flag{xor_is_reversible}\n' }, { in: '2c262b2d313a2b3e25257e7a7e153d2b3915222f382f37\n' }, { in: '00112233\n', out: 'No key found\n' }],
      hint: 'Loop key from 0 to 255 and XOR every byte. Decode with ISO-8859-1 so every byte maps to exactly one char. Check <code>startsWith("flag{")</code>.' },
    { id: 'm17c4', type: 'code', diff: 'h', title: 'Base64 onion',
      desc: `<p>A flag was Base64-encoded several times. Keep decoding until the text starts with <code>flag{</code>. Print <code>Layers: k</code> and the flag. If decoding fails (invalid Base64) before you reach a flag, print <code>Corrupted at layer k</code>, where k is the layer that failed, counting from 1.</p>`,
      starter: SC,
      sol: J`import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next().trim();
        int layers = 0;
        while (!s.startsWith("flag{")) {
            try {
                s = new String(Base64.getDecoder().decode(s), StandardCharsets.UTF_8).trim();
                layers++;
            } catch (IllegalArgumentException e) {
                System.out.println("Corrupted at layer " + (layers + 1));
                return;
            }
        }
        System.out.println("Layers: " + layers);
        System.out.println(s);
    }
}`, tests: [{ in: 'V20xNGFGb3pkR2xPYWxKbVlqSTFjR0l5TlRsRFp6MDlDZz09Cg==\n', out: 'Layers: 3\nflag{b64_onion}\n' }, { in: 'Wm14aFozdDNNVzVmTkcxaGVsOURWRVo5\n' }, { in: 'V20xNGFGb3pkR2xPYWxKbVlqSTFjR0l5TlRsRFp6MDlDZz09Cg=!\n', out: 'Corrupted at layer 1\n' }, { in: 'flag{already_plain}\n', out: 'Layers: 0\nflag{already_plain}\n' }],
      hint: '<code>Base64.getDecoder().decode()</code> throws IllegalArgumentException on bad input. Some layers end with a newline, so <code>trim()</code> after each decode.' },
    { id: 'm17c5', type: 'code', diff: 'm', title: 'IPv4 validator',
      desc: `<p>Read n, then n strings. Print <code>VALID</code> or <code>INVALID</code> for each. A valid IPv4 address has exactly 4 parts separated by dots. Each part is 1–3 digits with a value from 0 to 255, and has no leading zeros (except "0" itself). Don't use regex shortcuts for the numeric range.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    static boolean valid(String ip) {
        String[] parts = ip.split("\\.", -1);
        if (parts.length != 4) return false;
        for (String p : parts) {
            if (p.isEmpty() || p.length() > 3) return false;
            for (char c : p.toCharArray()) if (c < '0' || c > '9') return false;
            if (p.length() > 1 && p.charAt(0) == '0') return false;
            if (Integer.parseInt(p) > 255) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) System.out.println(valid(sc.next()) ? "VALID" : "INVALID");
    }
}`, tests: [{ in: '6\n192.168.1.1\n256.1.1.1\n10.0.0\n01.2.3.4\n0.0.0.0\n1.2.3.4.\n', out: 'VALID\nINVALID\nINVALID\nINVALID\nVALID\nINVALID\n' }, { in: '4\n255.255.255.255\n1..2.3\n-1.2.3.4\na.b.c.d\n' }],
      hint: '<code>split("\\\\.", -1)</code>: the dot must be escaped, and the -1 keeps trailing empty parts, so "1.2.3.4." gives 5 parts.' },
    { id: 'm17c6', type: 'code', diff: 'm', title: 'Run-length encoding',
      desc: `<p>Line 1 is <code>ENC</code> or <code>DEC</code>. ENC compresses the text into char + count pairs: <code>aaabcc</code> → <code>a3b1c2</code>. DEC reverses it (counts can have several digits: <code>x12</code>). The text contains no digits.</p>`,
      starter: SC,
      sol: J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String mode = sc.nextLine().trim();
        String s = sc.nextLine();
        StringBuilder sb = new StringBuilder();
        if (mode.equals("ENC")) {
            for (int i = 0; i < s.length(); ) {
                int j = i;
                while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
                sb.append(s.charAt(i)).append(j - i);
                i = j;
            }
        } else {
            for (int i = 0; i < s.length(); ) {
                char c = s.charAt(i++);
                int start = i;
                while (i < s.length() && Character.isDigit(s.charAt(i))) i++;
                sb.append(String.valueOf(c).repeat(Integer.parseInt(s.substring(start, i))));
            }
        }
        System.out.println(sb);
    }
}`, tests: [{ in: 'ENC\naaabcc\n', out: 'a3b1c2\n' }, { in: 'DEC\nx12y1\n', out: 'xxxxxxxxxxxxy\n' }, { in: 'ENC\nWWWWWWWWWWWWBWWWWWWWWWWWWBBB\n' }, { in: 'DEC\na3b1c2\n' }, { in: 'ENC\n  !!\n' }],
      hint: 'ENC: walk j forward while chars match; the count is j − i. DEC: read one char, then all the digits after it, and use <code>String.repeat</code>.' },
    { id: 'm17c7', type: 'code', diff: 'h', title: 'Inventory system',
      desc: `<p>Build a small store system with an <code>Item</code> class (name, qty, price). Process commands until <code>END</code>:</p>
<ul><li><code>ADD name qty price</code> → <code>Added name</code>. If the item exists, add qty and update the price.</li>
<li><code>SELL name qty</code> → <code>Sold qty name for X.XX</code>, <code>Unknown item</code>, or <code>Only k left</code></li>
<li><code>REPORT</code> → one line per item, sorted by name: <code>name qty @ price</code>; then <code>Stock value: X.XX</code> and <code>Revenue: X.XX</code></li></ul><p>Prices have 2 decimals.</p>`,
      starter: SC,
      sol: J`import java.util.*;

class Item {
    final String name;
    int qty;
    double price;

    Item(String name, int qty, double price) {
        this.name = name;
        this.qty = qty;
        this.price = price;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        TreeMap<String, Item> stock = new TreeMap<>();
        double revenue = 0;
        while (sc.hasNext()) {
            String cmd = sc.next();
            if (cmd.equals("END")) break;
            switch (cmd) {
                case "ADD" -> {
                    String name = sc.next();
                    int q = sc.nextInt();
                    double p = sc.nextDouble();
                    Item it = stock.get(name);
                    if (it == null) stock.put(name, new Item(name, q, p));
                    else { it.qty += q; it.price = p; }
                    System.out.println("Added " + name);
                }
                case "SELL" -> {
                    String name = sc.next();
                    int q = sc.nextInt();
                    Item it = stock.get(name);
                    if (it == null) System.out.println("Unknown item");
                    else if (q > it.qty) System.out.println("Only " + it.qty + " left");
                    else {
                        it.qty -= q;
                        revenue += q * it.price;
                        System.out.printf("Sold %d %s for %.2f%n", q, name, q * it.price);
                    }
                }
                case "REPORT" -> {
                    double value = 0;
                    for (Item it : stock.values()) {
                        System.out.printf("%s %d @ %.2f%n", it.name, it.qty, it.price);
                        value += it.qty * it.price;
                    }
                    System.out.printf("Stock value: %.2f%n", value);
                    System.out.printf("Revenue: %.2f%n", revenue);
                }
            }
        }
    }
}`, tests: [{ in: 'ADD pen 10 12.50\nADD notebook 5 45\nSELL pen 3\nSELL pen 20\nSELL eraser 1\nADD pen 5 13\nREPORT\nEND\n', out: 'Added pen\nAdded notebook\nSold 3 pen for 37.50\nOnly 7 left\nUnknown item\nAdded pen\nnotebook 5 @ 45.00\npen 12 @ 13.00\nStock value: 381.00\nRevenue: 37.50\n' }, { in: 'REPORT\nEND\n' }, { in: 'ADD usb 2 199.99\nSELL usb 2\nSELL usb 1\nREPORT\nEND\n' }],
      hint: 'Use a TreeMap&lt;String, Item&gt; so REPORT comes out sorted. Get the item once, then branch on whether it is null.' },
  ]
});
