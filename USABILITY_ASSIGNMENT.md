# LernStar — Prototype evaluation, Design B
Baseline (Design A): team main commit 5ede019. Original site: https://samerbdwy.github.io/lernstar-prototype/
Design B is isolated in assignment-usability-improvements. It retains the same mock Fractions exam, OCR errors, scores, roles, languages, release and parent privacy rules. No real exam files or account data are required.

## Changes and rationale
| Original limitation (code inspection) | Design B improvement | HCI principle |
|---|---|---|
| Student navigation depended heavily on home tiles and brand link | Persistent student navigation with current location | Recognition rather than recall; consistency |
| Assessment state was scattered across screens | Five-stage state-based workflow indicator | Visibility of system status |
| Mistakenly added pages could not be removed; six-page limit silently stopped capture | Remove page, actionable count/limit and explanation before continuing | User control and freedom; error prevention |
| Verification button could be pressed while checks remained | Explicit remaining-check status, disabled final action until ready; labeled question navigation | Error prevention; help users recognize and recover from errors |
| Dashboard status link was prevented by delegated click handler | Status shortcut opens the matching queue | Match between action and result |
| Grade table required horizontal scrolling on small screens; review panels narrow | Responsive labeled grading cards, two-column evidence and full-width feedback | Aesthetic/minimalist design; readability |
| Release prerequisite message was generic | Explicit live prerequisite checklist | Visibility; error prevention |
| Reset and accept-all could discard work silently | Confirmation before resetting or overwriting edited marks | Error prevention; user control |
| Keyboard focus was lost on dynamic rerenders and several controls lacked state labels | Focus restoration, skip link, visible focus, larger controls, pressed/current labels | Accessibility; consistency |
| Parent sharing state required interpretation from separate cards | Explicit sharing status, without exposing unreleased data | Visibility; privacy |

Changes are code-based observations, not measured usability improvements until the experiment is performed. English and German text is included. Automated tests are not participant results.

## Running and testing
Run python -m http.server 8765 in the repo and open http://127.0.0.1:8765/.
Run node --test tests/review.test.cjs tests/messaging.test.cjs tests/usability.test.cjs.
Browser smoke test: submit a mock exam, retake blurry page, remove an accidental page, verify the three OCR errors and decimal comma, adjust Q4, confirm gap and flag, release, navigate to student results. Tested at 1280px then 375px; no reported page errors. Full visual/a11y audit and participant pilot still needed.

## Suggested standardized participant tasks (for experiment owner)
Use a fresh demo state for each design. Do not use real child exam files. Ask participants to complete the same tasks without showing a walkthrough or highlighting Design B features:
1. As a student, submit the Fractions exam using the mock camera, ensuring all captured pages are clear.
2. As a teacher, find the submitted exam, verify the OCR text against the scanned answers and send it for grading.
3. Review the AI's marks, award the decimal-comma mark in Q4 if justified, decide the learning gap and flag, release feedback.
4. As the student, find the confirmed score and practice recommendation, then start practice.
Use a neutral facilitator script, identical devices and time policy. Record anonymous participant IDs and the design tested, not real names. Half A then B, half B then A; reset between participants and designs. Collect the standard ten-question SUS after each design and analyze paired scores in Jamovi. Confirm with TA if university students may substitute for intended child/teacher users; acknowledge limitations.

## Submission
This document is a technical handoff for the team, not the final experiment report. No participants or SUS data have been fabricated. Disclose AI assistance and preserve the relevant chat history in accordance with course instructions.
