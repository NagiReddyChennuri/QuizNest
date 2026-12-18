# QuizNest Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` and its subcollections (`/quizzes/{quizId}`, `/attempts/{attemptId}`) belongs solely to `userId` (`request.auth.uid == userId`), and `ownerId`/`uid` in the payload must match `request.auth.uid`.
2. **Master Gate**: A quiz or attempt can only be created when the parent `/users/{userId}` profile document exists, and an attempt can only be created when the referenced `/users/{userId}/quizzes/{quizId}` document exists.
3. **Immutable Audit Fields**: `uid`, `ownerId`, `createdAt`, `quizId`, and `attemptedAt` cannot be modified after creation.
4. **Server Timestamps**: All creation and update timestamps (`createdAt`, `updatedAt`, `attemptedAt`, `latestAttemptAt`) must strictly equal `request.time`.
5. **Bounded Payloads**: All strings and arrays have strict minimum/maximum size bounds to prevent denial-of-wallet resource exhaustion.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read/write to `/users/uid1/quizzes/q1`.
2. Cross-user read/list by authenticated `uid2` on `/users/uid1/quizzes`.
3. Cross-user write by authenticated `uid2` creating `/users/uid1/quizzes/q1` with `ownerId: "uid2"`.
4. Identity spoofing: `uid1` creates `/users/uid1/quizzes/q1` with `ownerId: "uid2"`.
5. Shadow field injection: `uid1` creates a quiz with extra ghost field `isAdmin: true`.
6. Timestamp tampering: `uid1` creates a quiz with a client-forged `createdAt` not equal to `request.time`.
7. Oversized ID poisoning: `uid1` attempts to create `/users/uid1/quizzes/<200-char-invalid-id!>`.
8. Oversized payload: `uid1` submits `sourceNotes` exceeding 40,000 characters or `questions` with 0 or >20 items.
9. Type poisoning on update: `uid1` updates `latestScore` on a quiz with a string `"100"` instead of an integer.
10. Immutable field overwrite: `uid1` updates a quiz's `createdAt` or `ownerId`.
11. Orphaned attempt: `uid1` creates an attempt referencing a `quizId` that does not exist under `/users/uid1/quizzes`.
12. Attempt mutation: `uid1` attempts to update a completed attempt record to inflate `score` or `xpEarned`.
