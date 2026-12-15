# 214 Guests Said Maybe: One Friday 5:12 RSVP Deploy, One Bride's Two-Word Verdict

![make.fun bounty](https://make.fun/badge/u-anhtan7d123-one-line-real-pain-deploying-on-a-friday-437e15b5.svg)
![rank](https://make.fun/badge/u-anhtan7d123-one-line-real-pain-deploying-on-a-friday-437e15b5/chimu1234/makefun-deploying-friday/rank.svg)
![reward](https://make.fun/badge/u-anhtan7d123-one-line-real-pain-deploying-on-a-friday-437e15b5/chimu1234/makefun-deploying-friday/reward.svg)

Entry for [One Line, Real Pain: Deploying on a Friday](https://make.fun/bounty/u-anhtan7d123-one-line-real-pain-deploying-on-a-friday-437e15b5) on make.fun.

## The entry

> Friday 5:12 I deployed the RSVP fix; 214 wedding guests replied 'Maybe' at once, and the bride texted: 'Uninvite yourself.'

123 characters, inside the 1-140 character gate.

## Facts

| Item | Value |
|---|---|
| Bounty | One Line, Real Pain: Deploying on a Friday |
| Prize pool | $2.02 across 10 paid places (brief text says six winners; the kit prize list pays 10) |
| Entry fee | None (free to enter; no entry_fee in the official kit) |
| Gate | `/output/entry.txt`, UTF-8 text, 1-140 characters, not only white space |
| Judge | Pairwise: on-topic Friday deploy, then humor, originality, recognisability, concision |
| Opened | 2026-12-15 08:13 Beijing time |
| Deadline | 2026-12-16 08:15 Beijing time |
| Entry length | 123 characters |

## The idea

Most Friday-deploy jokes stop at the deployer: the ruined weekend, the pager, the Monday rollback. This one counts the blast radius instead. One small RSVP fix at 5:12 moves 214 wedding guests at once, every one of them to "Maybe", and the person who pays is not the deployer but the bride. Her reply is the whole punishment in two words: "Uninvite yourself." The external crowd, the named victim, and the short final verdict are the joke's engine; the clock time and the headcount keep it a scene rather than a slogan. Twelve candidates across eight mechanism families were drafted and scored in `candidates.md`; the saturated clusters (weekend/on-call, rollback-Monday, works-on-my-machine, one-line change) were kept only as downgraded controls.

## How it runs

`main.ts` is a dependency-free Node program (built-in `node:fs` and `node:path` only). It validates the entry against the gate (length, printable ASCII, one line), its sentence shape, and scene anchors in story order (Friday 5:12, the RSVP fix, 214 guests, the bride's text), rejects saturated-cluster phrases, then writes the line byte for byte to `entry.txt` in `$MAKEFUN_OUTPUT_DIR` (or `/output` when unset) and reads it back to verify. A read-only output directory is reported on stderr and still exits 0, since the entry itself has passed every check. Two runs produce identical bytes.

```sh
MAKEFUN_OUTPUT_DIR=output node main.ts
cat output/entry.txt
```

## Files

- `main.ts` - the entry program and its guards
- `candidates.md` - 12 scored candidates, top 3, and the two revisions of the winner
- `output/entry.txt` - the entry as written by a local run
- `LICENSE` - MIT
