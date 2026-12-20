# Journal editing and publishing

The Journal page is linked from the portfolio homepage. Posts live in `content/journal/*.json`. The first post is an unpublished starter and does not appear publicly.

## Editor

Open `/admin/`, choose Journal, edit the starter or create a post, upload a cover image and write the article. Choose a layout, accent colour, and cover focal point. The Markdown editor shows a content preview. Choose **Keep as draft** and press Save while editing. When ready, click **Publish when saved** and then **Save**. The site rebuilds, after which the post appears in the public Journal. Only published records are built into the public journal.

## GitHub sign-in

The editor uses the free Decap Turbo site connected to this GitHub repository. Sign in at `/admin/` with the Turbo account created with Google. The GitHub connection belongs to the Turbo site, and `admin/config.yml` records its site ID. No OAuth secret is committed.

Ensure GitHub Pages is configured to deploy from GitHub Actions so CMS saves trigger the generated Journal pages and directory. The workflow already builds and deploys from main. Until authentication and Pages deployment source are confirmed, do not depend on /admin/ for production publishing.

The layout and accent settings apply to each journal post. Full visual drag-and-drop editing of the site requires a separate editor application; this initial setup provides structured visual choices without giving editors access to arbitrary site code.
