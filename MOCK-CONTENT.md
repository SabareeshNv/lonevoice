# Sample content (mock-content branch)

This branch exists only to preview the site with plenty of content. It adds sample
posts (`src/content/posts/mock-*.md`), sample pictures (`src/assets/covers/mock-*.jpg`),
sample book covers (`src/assets/books/mock-*.jpg`) and replaces `src/content/books.yaml`
with a sample list (some books are invented).

**Never merge this branch into `main`.** To use the design without the sample content,
merge `claude` instead. To remove the sample content from a copy of this branch, delete
those files and restore `src/content/books.yaml` from `main`.
