# FrameProof

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js, React, TypeScript, versioned JSON fixtures, and Playwright, as specified in the brief

## Users

Frontend engineers and reviewers checking whether an implementation meets a specific UI task

## Product Purpose

Make frontend evaluation reproducible and explain each pass or failure with inspectable evidence

## Operating Context

Reviewers browse tasks, inspect mockups and acceptance criteria, compare reference and candidate screenshots, and add human judgment where automation is insufficient

## Capabilities and Constraints

Three owned tasks: responsive filter panel, accessible modal, and SVG selection and movement. No arbitrary uploads, accounts, submitted-code execution, AI API, or model leaderboard. Each run records fixture, Git commit, criterion results, and optional screenshots. One command reproduces reports.

## Product Principles

- Test behavior with interaction checks
- Keep visual comparisons deterministic
- Show why each criterion passed or failed
- Restrict execution to owned fixtures
