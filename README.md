<p align="center">
  <img width="500" height="500" src="https://github.com/trustsquad/trustsquad.studio/blob/main/Trust%20Squad%20Studio-1.png">
</p>



# The vibes you need. 
## The Trust Squad provides you with good music for the lazy evenings and the nights you won't tell your parents about.

## Local preview

Run `python3 -m http.server 8049 --bind 127.0.0.1` from this folder
and open http://127.0.0.1:8049/. No build or API keys are needed.

## Adding a playlist

1. Open [Add Spotify playlist](https://github.com/trustsquad/trustsquad.studio/actions/workflows/add-playlist.yml) in GitHub Actions.
2. Select **Run workflow** on `main`. Paste the full public Spotify playlist link and enter a genre label.
3. Run the workflow and check the deployment step for confirmation.

The workflow gets the title from Spotify, appends the entry to `playlists.json`,
commits it to `main`, and requests a GitHub Pages build. The site uses the
root of `main` as its Pages source. No additional secrets are required.

If deployment fails after the commit, rerun with the same inputs to retry
without adding another entry. To reorder, rename, or remove entries, edit
`playlists.json` directly. Spotify supplies the covers and tracks.
