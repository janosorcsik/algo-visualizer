import { get, lookup } from "../../lib/get";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
// Layout of the FINAL trie (560×340 viewBox). '·' is the root; the ids
// "n·" (the 'n' of "in") and "n²" (the second 'n' of "inn") are unique keys
// but display as a plain "n" via their label.
const TRIE_GRAPH = {
  nodes: {
    "·": { x: 280, y: 45 },
    t: { x: 180, y: 115 },
    i: { x: 400, y: 115 },
    e: { x: 180, y: 190 },
    n·: { x: 400, y: 190, label: "n" },
    a: { x: 100, y: 270 },
    d: { x: 180, y: 270 },
    n: { x: 260, y: 270 },
    "n²": { x: 400, y: 270, label: "n" },
  },
  edges: [
    ["·", "t"],
    ["·", "i"],
    ["t", "e"],
    ["e", "a"],
    ["e", "d"],
    ["e", "n"],
    ["i", "n·"],
    ["n·", "n²"],
  ],
  directed: true,
  width: 560,
  height: 340,
} satisfies Graph;

// Prefix -> node id mapping (the actual trie paths).
const NODE_OF_PREFIX: Record<string, string> = {
  t: "t",
  te: "e",
  tea: "a",
  ted: "d",
  ten: "n",
  i: "i",
  in: "n·",
  inn: "n²",
};

const PARENT_OF: Record<string, string> = {
  t: "·",
  e: "t",
  a: "e",
  d: "e",
  n: "e",
  i: "·",
  n·: "i",
  "n²": "n·",
};

const WORDS = ["tea", "ted", "ten", "in", "inn"];

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodeState: Record<string, GraphNodeState> = {};
  const nodeLabels: Record<string, string> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const created = new Set<string>();
  const inserted: string[] = [];

  // Initially only the root exists; all letter nodes are hidden.
  for (const id of Object.keys(TRIE_GRAPH.nodes)) nodeState[id] = "hidden";
  nodeState["·"] = "visited";

  const snap = (word: string | null, pos: number, message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: { ...nodeLabels },
      edgeState: { ...edgeState },
      aux: [
        {
          label: "word",
          value: word ? `${word} (${pos}/${word.length})` : "—",
        },
        {
          label: "inserted words",
          value: inserted.length > 0 ? inserted.join(", ") : "—",
        },
      ],
      message,
    });
  };

  snap(
    null,
    0,
    "Empty trie: only the root (·) exists. Inserting words letter by letter.",
  );

  for (const word of WORDS) {
    const path: string[] = [];
    let prefix = "";
    for (const [i, ch] of [...word].entries()) {
      prefix += ch;
      const id = lookup(NODE_OF_PREFIX, prefix);
      const isNew = !created.has(id);
      created.add(id);
      path.push(id);
      nodeState[id] = "current";
      edgeState[`${lookup(PARENT_OF, id)}-${id}`] = "used";
      if (isNew) {
        snap(
          word,
          i + 1,
          `"${word}": child '${ch}' does not exist. Creating a new node.`,
        );
      } else {
        snap(
          word,
          i + 1,
          `"${word}": child '${ch}' already exists, so we walk through it.`,
        );
      }
    }

    // End of word: set the isEnd flag on the last node.
    inserted.push(word);
    const last = get(path, path.length - 1);
    for (const id of path) {
      nodeState[id] = nodeLabels[id] === "✓" ? "done" : "visited";
    }
    nodeState[last] = "done";
    nodeLabels[last] = "✓";
    snap(
      word,
      word.length,
      `"${word}" inserted: end-of-word marker (✓) set on the last node.`,
    );
  }

  // Longest prefixes that at least two words have in common.
  const prefixes = Object.keys(NODE_OF_PREFIX);
  const users = (p: string) => WORDS.filter((w) => w.startsWith(p)).length;
  const shared = prefixes.filter(
    (p) =>
      users(p) > 1 &&
      !prefixes.some((q) => q !== p && q.startsWith(p) && users(q) > 1),
  );
  snap(
    null,
    0,
    `Trie complete: ${WORDS.length} words, shared prefixes (${shared.join(", ")}) stored only once.`,
  );
  return steps;
}

export default {
  id: "trie",
  category: "Trees",
  title: "Trie (Prefix Tree)",
  subtitle: "Storing words letter by letter, sharing common prefixes",
  complexity: [
    { operation: "Insert a word of length L", time: "O(L)", space: "O(L)" },
    { operation: "Search a word of length L", time: "O(L)", space: "O(1)" },
    {
      operation: "Prefix check (startsWith) of length L",
      time: "O(L)",
      space: "O(1)",
    },
    {
      operation: "Storage for n words (avg length L)",
      time: "—",
      space: "O(n · L)",
    },
  ],
  viz: "graph",
  graph: TRIE_GRAPH,
  description: [
    'A <b>trie</b> (prefix tree) stores words so that each edge is a letter: the path from the root to a node spells out a prefix. Common prefixes are shared across words: the trio "tea", "ted", "ten" stores the <code>t→e</code> path only once.',
    'Each node holds a <code>children</code> map (letter → child) and an <b><code>isEnd</code></b> flag that indicates whether a word ends at that node. This lets both "in" and "inn" be searchable even though one is a prefix of the other.',
    "Both insert and search are <code>O(L)</code>, where L is the word length, <b>independent of the number of stored words</b>. This makes the trie unbeatable for prefix-based problems: autocomplete, dictionary lookup with wildcards, Word Search II.",
  ],
  code: {
    javascript: `
class TrieNode {
  constructor() {
    this.children = new Map(); // letter -> TrieNode
    this.isEnd = false;        // does a word end here?
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, new TrieNode()); // new node if needed
      }
      node = node.children.get(ch);
    }
    node.isEnd = true; // end-of-word marker
  }

  search(word) {
    const node = this.#walk(word);
    return node !== null && node.isEnd; // must be a full word, not just a prefix
  }

  startsWith(prefix) {
    return this.#walk(prefix) !== null;
  }

  #walk(s) {
    let node = this.root;
    for (const ch of s) {
      node = node.children.get(ch);
      if (node === undefined) return null; // dead end
    }
    return node;
  }
}
`,
    csharp: `
public class Trie {
    private class Node {
        public Dictionary<char, Node> Children = new(); // letter -> child
        public bool IsEnd;                              // end-of-word marker
    }

    private readonly Node root = new();

    public void Insert(string word) {
        Node node = root;
        foreach (char ch in word) {
            if (!node.Children.TryGetValue(ch, out Node? next)) {
                next = new Node(); // new node if not present yet
                node.Children[ch] = next;
            }
            node = next;
        }
        node.IsEnd = true;
    }

    public bool Search(string word) {
        Node? node = Walk(word);
        return node != null && node.IsEnd; // full word required
    }

    public bool StartsWith(string prefix) => Walk(prefix) != null;

    private Node? Walk(string s) {
        Node? node = root;
        foreach (char ch in s) {
            if (!node.Children.TryGetValue(ch, out node)) return null;
        }
        return node;
    }
}
`,
    go: `
type Trie struct {
    children map[byte]*Trie // letter -> child
    isEnd    bool           // end-of-word marker
}

func Constructor() Trie {
    return Trie{children: map[byte]*Trie{}}
}

func (t *Trie) Insert(word string) {
    node := t
    for i := 0; i < len(word); i++ {
        ch := word[i]
        if node.children[ch] == nil {
            next := Constructor() // new node if not present yet
            node.children[ch] = &next
        }
        node = node.children[ch]
    }
    node.isEnd = true
}

func (t *Trie) Search(word string) bool {
    node := t.walk(word)
    return node != nil && node.isEnd // full word required
}

func (t *Trie) StartsWith(prefix string) bool {
    return t.walk(prefix) != nil
}

func (t *Trie) walk(s string) *Trie {
    node := t
    for i := 0; i < len(s); i++ {
        node = node.children[s[i]]
        if node == nil {
            return nil // dead end
        }
    }
    return node
}
`,
  },
  leetcode: [
    {
      num: 208,
      title: "Implement Trie (Prefix Tree)",
      diff: "medium",
      url: "https://leetcode.com/problems/implement-trie-prefix-tree/",
    },
    {
      num: 211,
      title: "Design Add and Search Words Data Structure",
      diff: "medium",
      url: "https://leetcode.com/problems/design-add-and-search-words-data-structure/",
    },
    {
      num: 212,
      title: "Word Search II",
      diff: "hard",
      url: "https://leetcode.com/problems/word-search-ii/",
    },
    {
      num: 648,
      title: "Replace Words",
      diff: "medium",
      url: "https://leetcode.com/problems/replace-words/",
    },
    {
      num: 677,
      title: "Map Sum Pairs",
      diff: "medium",
      url: "https://leetcode.com/problems/map-sum-pairs/",
    },
    {
      num: 1268,
      title: "Search Suggestions System",
      diff: "medium",
      url: "https://leetcode.com/problems/search-suggestions-system/",
    },
  ],
  generateSteps,
} satisfies Topic;
