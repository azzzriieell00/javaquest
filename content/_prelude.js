// Authoring helpers (used only at build time by build.mjs)
globalThis.J = String.raw;
globalThis.JQ = [];
const escH = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// pre`...` -> highlighted code block inside lesson HTML
globalThis.pre = (strings, ...vals) => {
  const s = String.raw(strings, ...vals).replace(/^\n+|\s+$/g, '');
  return '<pre class="lc"><code>' + escH(s) + '</code></pre>';
};
globalThis.SC = J`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Write your code here

    }
}`;
globalThis.NOIN = J`public class Main {
    public static void main(String[] args) {
        // Write your code here

    }
}`;
