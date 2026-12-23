# Lesson videos

Put each lesson in three languages using this naming pattern:

```
<slug>-en.mp4
<slug>-hinglish.mp4
<slug>-hindi.mp4
```

The chat room's video card currently uses the slug `inflation`, so add:

- `inflation-en.mp4`
- `inflation-hinglish.mp4`
- `inflation-hindi.mp4`

The card automatically plays the file for the learner's selected teaching language.
For many or large videos, host them on a CDN (e.g. Cloudflare R2, Bunny, Mux) and change the `src` in `src/components/VideoLesson.tsx`.
