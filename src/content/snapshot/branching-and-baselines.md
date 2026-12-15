---
title: Branches and baselines
description: How Chromatic decides which visual or accessibility snapshots to compare when using UI Tests and UI Review
sidebar: { order: 2, label: 'Branches & baselines' }
---

# Branches, baselines, and git history

This document describes how Chromatic decides which visual or accessibility snapshots to compare when using UI Tests or UI Review.

- [UI Tests](#ui-tests-verify-changes-on-one-branch): Verify changes on one branch (uses baselines)
- [UI Review](#ui-review-compare-two-branches-for-changes): Compare two branches for changes (does not use baselines)

![Git graph with main branch commits M, A, B, C and a new_feature branch off M with commits D, E, F. M and F are highlighted.](../../images/diagrams/branches-baselines-overview.svg)

<div class="aside">

Visualize the different comparisons methods using the git history diagram above. **UI Tests** compares commit F to E, the previous commit in the git history or its direct ancestors. **UI Review** always compares commit F to M, the merge base.

</div>

## UI Tests: Verify changes on one branch

UI Tests serve as visual and accessibility regression tests between builds. When modifications are made in a PR, the tests fail until the new visual and/or accessibility snapshots are accepted as baselines.

### What’s a baseline?

A baseline is the last known “good” state of the story in a given [mode](/docs/modes). UI Tests capture snapshots and compare them to baselines to detect changes.

Chromatic’s objective is to maintain an up to date “baseline” for each story. Baselines live alongside the git history and persist through git branching and merging.

Baselines only update when changes are [accepted](/docs/quickstart#4-review-changes) by you or your team. Since baselines are tracked independently for each branch, when you merge that branch into another (for instance back into `main`), the baseline comes with it.

Conceptually, this is akin to storing a snapshot file in your repository with each accepted change, though Chromatic does not actually do this.

<details>
<summary>What happens to baselines when there are multiple branches?</summary>

In a multi-branch development workflow, each branch maintains its own baseline — a snapshot of the approved component states at that point in time.

When you’re working on a feature branch, Chromatic selects a baseline from a previous commit on that same branch. For a newly created branch, the baseline is inherited from the commit it was branched off from.

Even if someone merges approved visual changes into the `main` branch, other branches won’t automatically reflect those updates in their baselines. Each branch’s baseline remains unchanged until it's explicitly updated. That’s why, when working across multiple branches, it's important to periodically sync with the `main` branch to pick up the latest approved changes.

If your branch is using an outdated baseline, you might see false positives in visual tests — changes that look “new” but were already approved and merged elsewhere. This can lead to unnecessary review work and confusion.

To avoid that, make it a habit to regularly merge or rebase from the `main` branch into your feature branches. It helps keep your baseline up to date and reduces noise in your visual diffs. Encouraging this practice across the team can keep things aligned and workflows smooth.

</details>

<details>
<summary>What happens to baselines on merge?</summary>

When you merge two branches together, Chromatic can sometimes have two (or more) potential snapshots to use as the baseline (one from each branch). In such situations, Chromatic uses the baseline that was [accepted on the most recent commit](#what-if-there-are-multiple-ancestor-builds). To have Chromatic prefer the incoming baselines instead, see [preferring merged baselines](#preferring-merged-baselines).

</details>

<details>
<summary>What happens to baselines when a branch is rebased?</summary>

If you rebase a branch, then you create a new commit that isn’t a git descendent of the previous (pre-rebase) commit on that branch. For example, you update to branch off the latest commit off `main`.

Conceptually, that might mean that Chromatic should throw away any approvals that were made for builds on the branch, however this is probably not what you want.

For this reason, we _always_ include accepted baselines from the latest build on the current branch, regardless of git history. You can bypass this with the `--ignore-last-build-on-branch` flag of `chromatic`. It takes a branch name or glob pattern, so scope it to the branch you rebased. For example:

```shell
chromatic --ignore-last-build-on-branch=example-branch
```

With the flag, Chromatic only uses builds that are still in the branch's history, like the `main` build you rebased onto. Changes you accepted on the branch before the rebase show up for review again. Use it when that's what you want, for example to [revert changes you accepted by mistake](#what-if-i-accidentally-accept-unwanted-changes-can-i-delete-a-build).

If changes you already accepted keep coming back for review after a rebase, don't add the flag. Without it, Chromatic already keeps those approvals, and the flag discards them.

<div class="aside">

Read our CI [documentation](/docs/ci).

</div>

</details>

<details>
  <summary>Why is a reverted or deleted commit included in the baseline history?</summary>

Git operations that rewrite the history can cause a mismatch between your repository's history and Chromatic baseline history. Removing or altering a commit that has already been built in Chromatic will cause your histories to diverge if you don't run Chromatic after this change to update the baseline. Git "forgets" the commit, but Chromatic remembers it.

| Action              | Git             | Chromatic            |
| ------------------- | --------------- | -------------------- |
| `commit C` + `push` | `A` → `B` → `C` | `A` → `B` → `C`      |
| `reset --hard A`    | `A`             | `A` → `B` → `C`      |
| `commit D` + `push` | `A` → `D`       | `A` → `B` → `C`→ `D` |

The baseline history will keep the commits `B` and `C` which are now orphaned and may cause incorrect comparisons.
To leave them out, run the build for commit `D` with the `--ignore-last-build-on-branch` flag set to that branch. Changes you accepted on `B` and `C` will need to be reviewed again.

</details>

<details>
<summary>How do baselines get preserved during squash and rebase-merging?</summary>

Chromatic can detect squash and rebase merges and preserve your baselines between branches, even when squashing or rebasing wipes the git history. What it needs to do that depends on your Git provider:

- **GitHub:** you must install the [Chromatic GitHub App](/docs/access#github-app). Without it, Chromatic can't detect these merges.
- **Bitbucket:** works out of the box.
- **GitLab or an unlinked project:** Chromatic can't detect these merges on its own.

If Chromatic can't detect your merges, you have two options:

- **Tell Chromatic about each merged pull request.** Call the [`mergedPullRequestCreate`](/docs/api#mergedpullrequestcreate) mutation in the Chromatic API as soon as the pull request merges, before the build of the merge commit runs. Chromatic then carries over the baselines accepted on the merged branch.
- **Auto-accept changes on main.** Follow our process for [auto-accepting changes on main](/docs/branching-and-baselines#how-do-i-auto-accept-changes-on-main). This accepts every change in builds on `main`, whether or not it was reviewed on a branch.

If you use the “squash” or “rebase” merge feature on Pull Requests, then a commit is created on your base branch that is not a descendant of the commits for the PR. See the diagram below.

![Squash and rebase merges remove git history](../../images/squash-merge.png)

This means Chromatic has no way to tell, using git, that baselines accepted during the PR should “come over” to the main branch. Instead, we use git provider APIs to detect this situation. When running the squash/rebase merge commit, we’ll use the accepted baselines of the _most recent_ commit on the head branch of the PR.

</details>

<details>
  <summary>What if you accidentally reset your baselines and are seeing only new stories?</summary>

If you're revamping your Chromatic configuration, you may accidentally reset your baselines. This happens because the continuity of your baselines git history may break. For example, a build on `main` branch lost track of its ancestor causing all tests to appear as new in subsequent builds.

You can use git to bring your old baselines back.

1. Find a past build with the correct baselines.
2. Check out the corresponding branch for that build in git (e.g., `feature-branch`).
3. Make a new branch off of that (e.g., `feature-branch-baselines`).
4. Create a new commit (empty ok) and run a build to make "more recent" baselines.
5. Merge that commit into the current `main` branch.

</details>

<details>
  <summary>How do I auto-accept changes on <code>main</code>?</summary>

Use the `--auto-accept-changes` flag with the Chromatic CLI or the `autoAcceptChanges` option in your Chromatic config with the value as `"main"`. This will ensure that Chromatic will automatically accept any changes in your build on the `main` branch.

</details>

<details>
  <summary>Will deleting a branch in git affect my baseline?</summary>

No. You can safely delete branches in git, and it will not affect your baselines or snapshot history.

</details>

<details>
  <summary>What if I accidentally accept unwanted changes. Can I delete a build?</summary>

Chromatic does not currently support deleting individual builds within a project. Builds are integral to Chromatic's baseline algorithms, making deleting individual links in the chain complex and impossible at the moment.

If you want to revert to a previous baseline, you can use Git to restore old baselines. Identify a past build with the correct baselines, create a new branch for these changes and merge them into the current `main` branch using the `--auto-accept-changes` flag.

There are times where you may accept unwanted changes, and haven't merged these changes into your default branch. If the changes were on the most recent build, you can revert your acceptance in the dashboard, but there may be situations where the change was accepted on a previous build.

Let's say you've made a change to a component on your `feature-branch`, accepted it, and a build or two later realized you need to make a different change to the same component:

![Git graph with main branch commit X and a feature-branch off X with commits A (tagged "unwanted changes"), B, and C.](../../images/diagrams/unwanted-changes-on-feature.svg)

If you're still working on the feature branch where the changes were accepted, the changes made in the build tied to commit `A` will reflect as the baseline for the build tied to commit `C`. But in this situation, you likely want to see the changes from the commit `C` compared against the baselines prior to the build tied to commit `A`.

You can revert the baselines by rebasing commit `C` onto the commit before commit `A`. After you rebase, run Chromatic with the `--ignore-last-build-on-branch` set to your feature branch. Your next build will compare the changes from commit `C` against the baselines from commit `X`.

</details>

<details>
  <summary>What's the difference between an ancestor build and the baseline history?</summary>

The **baseline history** shows all previously accepted and unreviewed baselines for a specific story, while an **ancestor build** is the most recent parent commit. A build can have [multiple ancestor builds](/docs/branching-and-baselines#what-if-there-are-multiple-ancestor-builds). An ancestor build may not be part of the baseline history of a specific story.

</details>

### How are baselines calculated?

In Chromatic, a build contains of a set of snapshots, each of which is a snapshot of a single story in a single mode. The baseline is the last accepted snapshot on a given branch. Each branch has builds associated with it, so to find the baseline, we need to traverse git history for that branch to find the “ancestor” build.

#### Find the ancestor build(s)

When you create a new build for a new commit, Chromatic will calculate a baseline for each snapshot in the build (unless the snapshot is for a new story). The first step to do that is to calculate the ancestor(s) for the build itself.

The ancestor build is the most recent ancestor (commit) in the git history that has had Chromatic run against it. Often, it is the previous commit:

![Two sequential commits x (Build N) and y (Build N+1) on a single branch.](../../images/diagrams/ancestor-previous-commit.svg)

If you don’t run CI on every commit (which is common if you don’t push every single time you commit), there may be a gap:

![Three sequential commits x (Build N), y (no build), and z (Build N+1) on a single branch.](../../images/diagrams/ancestor-with-gap.svg)

Also, it is possible there is more than one most recent ancestor, in particular if the commit we are looking at is a merge commit:

![Git graph with main branch commits w and x (Build N), new_feature branch with commit p (Build N+1), then a merge into main as y (Build N+2), followed by z.](../../images/diagrams/ancestor-merge-commit.svg)

In this case, Build N+2 will have two ancestor builds (N, and N+1).
Things can get a little more complicated (see some exceptions below) but that’s the basic idea.
You can see the ancestor builds listed on the build page:

![Ancestor Builds](../../images/ancestor-builds.png)

#### Calculate a snapshot baseline from the ancestor build(s)

Once we’ve got the ancestor builds for a build, the algorithm to calculate the baseline for any given snapshot goes like this:

If there is one ancestor build, find if there is a snapshot for the same story & mode combination.

If there is, check the status of that snapshot:

- If it was _changed and those changes accepted_ (ie the snapshot was new or changed but has been accepted by your team), then use it as the baseline.
- If it was _unchanged_ (ie it was visually identically to its own baseline), then use it as the baseline.
- If it was _changed but denied or not yet accepted_, then we need to ignore it, and use _its baseline_ as the baseline for the new snapshot..

The last case bears thinking about a bit. Consider this scenario:

![Three sequential commits x (Build N), y (Build N+1), and z (Build N+2) on a single branch.](../../images/diagrams/revert-restore-color.svg)

Suppose then in commit y, we changed the color of our submit buttons to be orange rather than green. However, we realized this was a mistake and denied the change. Then in commit z we changed the colour back to green.

Then in Build N+2, we should compare the “new” green buttons to the original green buttons (from Build N). If they are back to the way they were before, the build should pass without you needing to intervene. If the green color is a different shade, Chromatic should show you a diff and you can decide if that’s what you wanted.

<details>
<summary>How do browsers work with baselines?</summary>

Baselines are calculated above the level of browsers. Clicking “accept” on a baseline will accept all visual snapshots taken in different browsers associated with that baseline. We can ignore multiple browsers when thinking about baselines.

</details>

<details>
<summary>What if there are multiple ancestor builds?</summary>

With multiple ancestor builds, Chromatic calculates the baseline the same way, but it can find more than one candidate baseline for the same story and mode. To break the tie, Chromatic uses the baseline that was accepted on the build with the most recent commit.

The commit date (the Git committer date) decides the tie, not the time you accepted the change. For example, if you accept a change at 4pm on a build of a 9am commit, a change accepted on a build of a noon commit still wins.

</details>

<details>
<summary>How do I visualize baseline history for a story?</summary>

When you [verify UI Test changes on Chromatic](/docs/quickstart#4-review-changes), you’ll see a historical set of baselines that correspond to the algorithm above. This helps you understand when the baseline changed, by who, and in which commit.

<video autoPlay muted playsInline loop width="600px" class="center" style="pointer-events: none;">
  <source src="/docs/assets/testscreen-baseline-history-detail-optimized.mp4" type="video/mp4" />
</video>

The snapshot marked “Most recent build....” is a change that hasn’t been accepted as a baseline yet. The baseline marked “current baseline” is the last known good version of the visual snapshot that was accepted by Tom Coleman. Going back in the timeline, the listed baselines show previous times the component changed.

</details>

## Move to a new repository

To keep your project and its baseline history, [unlink and relink the existing project](/docs/faq/link-a-repository) to the new repository. If you create a new Chromatic project instead, its baseline history starts over. You can compare the old and new repositories before establishing baselines in that new project.

### Set up the new project

1. Create a Chromatic project for the new repository.
2. Replace the old project token wherever the new repository supplies it, such as `CHROMATIC_PROJECT_TOKEN`, a CLI flag, or Chromatic config. Use the token from the new project's **Manage** page.

### If the new repository is still an unchanged copy

1. Run Chromatic in the new repository with `--auto-accept-changes` to establish its initial baselines.
2. Make your dependency, version, and configuration changes.
3. Run Chromatic again to compare your changes against those baselines.

### If the new repository has already diverged

Build the new Storybook and compare it against the old project's baselines before moving to the new project.

1. Build Storybook in the new repository:

   ```bash
   npm run build-storybook
   ```

2. Copy the output directory into a scratch directory in the old repository, such as `new-repo/`.
3. From the old repository, run Chromatic against that copied build:

   ```bash
   npx chromatic --storybook-build-dir=new-repo/storybook-static
   ```

   This creates a Chromatic build in the old project and compares the new Storybook against its baselines.

4. Review the changes in the old project.
5. If they're all expected, run Chromatic in the new repository with `--auto-accept-changes` to establish its baselines.

The new project starts its own baseline history. Keep the old project if you need to see which builds established the previous baselines or who accepted them.

## Check unexpected baselines

If a baseline looks wrong, check [how Chromatic finds ancestor builds](#find-the-ancestor-builds). After a squash or rebase merge, see [how Chromatic preserves baselines](#how-do-baselines-get-preserved-during-squash-and-rebase-merging). If a story renders differently between captures, check the [unstable tests guide](/docs/unstable-tests).

## Preferring merged baselines

When a build has [multiple ancestor builds](#what-if-there-are-multiple-ancestor-builds) (for example, on a merge commit), Chromatic has to choose which baseline to use for each story. By default, it picks the baseline that was accepted on the most recent commit.

That default works for most teams. But consider a busy repository where many people are working on the same UI. When you merge someone else’s changes into your branch (e.g., when you `git pull`) and they’ve touched the same stories as you, Chromatic can pick your baselines instead of the incoming ones. This results in you having to re-accept the changes the other person made, which you might not have the context on.

The `preferMergedBaselines` feature flag changes this behavior. When enabled, Chromatic prefers the “incoming” baselines from other branches, such as `main`, so you don’t have to re-accept changes that were already approved elsewhere. Without the flag, Chromatic can fall back to a stale baseline from the same branch, which can make approved changes from `main` appear as new diffs. With the flag enabled, Chromatic picks the fresher `main` baseline instead.

### Important things to know

- `preferMergedBaselines` is an account-level feature flag. It applies to all projects under the account. There is no way to enable it for a single project while leaving others on the default behavior.
- It can’t be enabled via a CLI flag and must be turned on by the Chromatic team on your behalf. To request it, [email support](mailto:support@chromatic.com) or message them via in-app chat.
- It only takes effect when there is a merge commit with multiple parents. If you use `git rebase` rather than `git merge`, Chromatic cannot see the other branch as an ancestor, so the flag has no effect.
- An “incoming” baseline is one that reaches the build through an ancestor build on a different branch from the branch the build runs on. Chromatic compares branch names. If every candidate baseline comes from a different branch, Chromatic prefers none of them and uses the default tie-break. This is the case for [merge queue](/docs/github-actions#run-chromatic-in-a-merge-queue) builds, which run on a temporary `gh-readonly-queue/...` branch.

### Workflows where it helps

#### High-frequency trunk-based development with long-lived PRs

In active teams, `main` updates rapidly while a developer works on a multi-day feature branch. Meanwhile, other developers merge updates to shared components (e.g., updating a global Button design) into `main`.

When you merge `main` into your feature branch, Chromatic's default behavior compares your branch against its own previous baseline on that branch. This forces you to re-approve the global Button changes, even though someone already vetted and approved them on main.

With `preferMergedBaselines`, Chromatic detects the merge commit, evaluates both parent histories, and pulls the newly approved Button baseline directly from main. You only review visual diffs unique to your branch.

![Git graph with main branch commits A and B (an accepted UI change) and a feature branch off A with commit C, where main is merged into the feature branch as merge commit M.](../../images/diagrams/prefer-merged-baselines.svg)

#### Integration and release branches

Enterprise workflows often use intermediate integration branches (e.g., `release/v2.1` or `staging`) before reaching production (`main`).

Bug fixes and component updates are often merged directly into the integration branch and approved there. When developers sync their feature branches with it (e.g., `git merge staging`), Chromatic would normally pick the older feature-branch baseline.

With `preferMergedBaselines`, Chromatic prioritizes the accepted baselines coming from the integration branch, so feature branches inherit pre-approved fixes immediately.

#### Parallel feature branches sharing base components

Two feature branches (`feature-A` and `feature-B`) are developed in parallel. `feature-A` completes first, updates shared design tokens, and merges into `main`. Developer B pulls `main` into `feature-B` (`git merge main`). Without the flag, Developer B is forced to re-verify Developer A’s design token changes because Chromatic defaults to `feature-B`’s older baseline, which causes confusion when Developer B lacks context on those changes. With `preferMergedBaselines`, Chromatic prioritizes `main`’s incoming baseline over `feature-B`’s historical baseline, bypassing redundant reviews.

### Limitations and considerations

- Commits and branches must still be in the git history for their baselines to be picked up.
- The flag uses the baseline at the last sync point from `main`, not `main`’s current `HEAD`. If your branch is significantly behind `main`, merge or rebase before the flag produces the expected result.

## UI Review: Compare two branches for changes

Similar to a code review, UI Review shows what changes will occur on the base branch upon PR merge, minimizing unintentional or disruptive merges. Chromatic compares each story on the head branch with its appearance on the base branch at the time of branching off (in git this is called the `merge base`).

### How changesets are generated

A changeset is a list of UI changes between two branches. [UI Review](/docs/review) compares the latest snapshots on a feature branch to the latest snapshots on the base branch (referenced as `merge base`) to generate a changeset.

Conceptually, this is similar to what systems like GitHub do when showing you the code changes in a pull/merge request.

Unlike UI Tests, UI Review does not use baselines to generate changesets so the list of changes may also show visual snapshots that were unreviewed in UI Tests.

<details>
<summary>What if I skip running Chromatic on a base branch?</summary>

UI Review will not work if you skip running `chromatic` on a base branch like `main`. Chromatic needs to have two builds to generate a changeset.

UI Review works differently than UI Tests. Some customers skip running `chromatic` on their base branches in UI Tests. This works for UI Tests because our baseline detection algorithm. UI Review needs `chromatic` to run in order to capture snapshots for comparison.

</details>

#### How is `merge base` calculated

To find the merge base build in Chromatic, we need to track back from the current latest build on a pull request until we find a build that was on the base branch. We then check that the build matches what’s in the git commit history (keep in mind you may not have run a build for every single commit!). Learn more about how we use [ancestor builds](#find-the-ancestor-builds).

Typically this leads to a situation like so:

![Git graph with base branch (commits x, y, z) and a head branch off x with commits w, p, q. x and q are highlighted as the merge base and head commit.](../../images/diagrams/merge-base-typical.svg)

Starting with the build corresponding to commit `q`, Chromatic walks back the commit and build history, through `p` and `w` until it reaches `x`. This is the “merge base” build (and also commit, which would be output from `git merge-base base head`).

Chromatic will now compare the stories from `q` to the corresponding stories in `x` to generate the UI changes for the PR.

If the head branch has been more recently updated from the base branch, the merge base can be a more recent commit than the point we branched off:

![Git graph where the head branch (commits w, p) has been updated from the base branch (commits y, z) via a merge commit q. z and q are highlighted.](../../images/diagrams/merge-base-updated.svg)

In this case the merge base starting at `q` will be `z`. It makes sense to use `z` as the point of comparison, otherwise (if we compared `q` to `x` as before) we would see a set of changes in the PR that were created by `y` and `z`, which would be confusing.

One thing to note is that if the merge base is quite old, the left hand side of the comparison may be quite old versions of your components. To work around this, merging (or rebasing) the base branch into the feature branch will resolve the issue, as demonstrated above.

<details>
<summary>What happens when the merge base build isn’t found? (patch builds)</summary>

If Chromatic searches for a merge base and doesn’t find one, it will prompt you to create a “patch build.” This situation typically comes about when you are first installing Chromatic and you don’t have a build for older, historical commits (like the commit `x` in the picture above).

The Chromatic CLI has a special option `--patch-build=$head...$base` which is intended for this purpose. What this does is:

1. Figure out what the merge base commit between head and base is in your git repo.
2. Check out that commit and update dependencies
3. Run a Chromatic build for that commit, flagging to the server that is is a special “patch” build (so it doesn’t affect [UI Tests](/docs#test-how-uis-look--function) baselines).
4. Put your repository back as it was before.

Essentially we are retroactively creating the merge base build, so we have something to compare against.

</details>
