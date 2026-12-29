// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

beforeAll(() => {
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  window.matchMedia ??= (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  });
});

afterEach(() => {
  cleanup();
  window.location.hash = "";
  localStorage.clear();
});

const heading = (name: string) =>
  screen.findByRole("heading", { level: 1, name });

describe("routing", () => {
  test("opens the topic named in the URL hash", async () => {
    window.location.hash = "#/bfs";
    render(<App />);
    expect(await heading("Breadth-First Search (BFS)")).toBeTruthy();
  });

  test("falls back to the first topic for an unknown hash", async () => {
    window.location.hash = "#/does-not-exist";
    render(<App />);
    expect(await heading("Sliding Window (Fixed)")).toBeTruthy();
    expect(window.location.hash).toBe("#/sliding-window-fixed");
  });

  test.each(["#/constructor", "#/__proto__", "#/toString", "#/%E0%A4%A"])(
    "survives the hostile hash %s",
    async (hash) => {
      window.location.hash = hash;
      render(<App />);
      expect(await heading("Sliding Window (Fixed)")).toBeTruthy();
      expect(window.location.hash).toBe("#/sliding-window-fixed");
    },
  );

  test("follows hash changes (links, back/forward)", async () => {
    render(<App />);
    await heading("Sliding Window (Fixed)");
    await act(async () => {
      window.location.hash = "#/dijkstra";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(await heading("Dijkstra Shortest Path")).toBeTruthy();
  });
});

describe("command palette", () => {
  test("resets the highlight when the query changes", async () => {
    const user = userEvent.setup();
    render(<App />);
    await heading("Sliding Window (Fixed)");

    await user.keyboard("{Control>}k{/Control}");
    const input = await screen.findByRole("combobox");
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}");
    await user.type(input, "sort");

    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options[0]?.getAttribute("aria-selected")).toBe("true");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0]?.id);

    await user.keyboard("{Enter}");
    expect(window.location.hash).toBe("#/bubble-sort");
    expect(await heading("Bubble Sort")).toBeTruthy();
  });
});

describe("navigation drawer", () => {
  test("traps focus, locks scroll and restores focus on Escape", async () => {
    const user = userEvent.setup();
    render(<App />);
    await heading("Sliding Window (Fixed)");

    const menuButton = screen.getByRole("button", { name: "Open menu" });
    await user.click(menuButton);
    const drawer = await screen.findByRole("dialog", { name: "Navigation" });
    expect(drawer.contains(document.activeElement)).toBe(true);
    expect(document.documentElement.style.overflow).toBe("hidden");

    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(drawer.contains(document.activeElement)).toBe(true);

    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(menuButton);
    expect(document.documentElement.style.overflow).toBe("");
  });
});

describe("code tabs", () => {
  test("keep the chosen language across topics", async () => {
    const user = userEvent.setup();
    render(<App />);
    await heading("Sliding Window (Fixed)");
    await user.click(await screen.findByRole("tab", { name: "Go" }));

    await act(async () => {
      window.location.hash = "#/bfs";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    await heading("Breadth-First Search (BFS)");
    const tab = await screen.findByRole("tab", { name: "Go" });
    expect(tab.getAttribute("aria-selected")).toBe("true");
  });
});

describe("player", () => {
  test("keyboard shortcuts step through the animation", async () => {
    const user = userEvent.setup();
    window.location.hash = "#/stack-parentheses";
    render(<App />);
    await heading("Valid Parentheses (Stack)");

    const slider = screen.getByRole<HTMLInputElement>("slider", {
      name: "Step position",
    });
    const position = () => slider.getAttribute("aria-valuetext");
    expect(position()).toMatch(/^Step 1 of /);
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(position()).toMatch(/^Step 3 of /);
    await user.keyboard("{ArrowLeft}");
    expect(position()).toMatch(/^Step 2 of /);

    // Home/End belong to the page unless focus is on the player.
    await user.keyboard("{End}");
    expect(position()).toMatch(/^Step 2 of /);

    screen.getByTitle("Play / pause (Space)").focus();
    await user.keyboard("{End}");
    const total = Number(slider.max) + 1;
    expect(position()).toBe(`Step ${total} of ${total}`);
    await user.keyboard("{Home}");
    expect(position()).toMatch(/^Step 1 of /);
  });

  test("Space plays and pauses unless focus is elsewhere on the page", async () => {
    const user = userEvent.setup();
    render(<App />);
    await heading("Sliding Window (Fixed)");
    const label = () => screen.getByTitle("Play / pause (Space)").textContent;

    await user.keyboard(" ");
    expect(label()).toMatch(/Pause$/);
    await user.keyboard(" ");
    expect(label()).toMatch(/Play$/);

    screen.getByRole("main").focus();
    await user.keyboard(" ");
    expect(label()).toMatch(/Play$/);
    await user.keyboard("k");
    expect(label()).toMatch(/Pause$/);
  });

  test("the speed button cycles through the speeds", async () => {
    const user = userEvent.setup();
    render(<App />);
    await heading("Sliding Window (Fixed)");
    const speed = screen.getByTitle("Playback speed");
    expect(speed.textContent).toBe("1×");
    await user.click(speed);
    expect(speed.textContent).toBe("2×");
    await user.click(speed);
    await user.click(speed);
    expect(speed.textContent).toBe("0.5×");
    expect(speed.getAttribute("aria-label")).toMatch(/switch to 1×$/);
  });
});
