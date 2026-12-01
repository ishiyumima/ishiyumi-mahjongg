# Hosting on GitHub Pages with your own domain

The workflow `.github/workflows/deploy.yml` builds the game (`npm run check`, `npm test`, `npm run build`) and publishes `dist/` on every
push to `main`. The build uses relative paths and hash routes, so it works under
`https://<user>.github.io/ishiyumi-mahjongg/` and on a domain root alike.

## 1. Switch on Pages (once)

Repository > Settings > Pages > Build and deployment > Source: **GitHub Actions**. After the next push the Actions tab shows
"Deploy to GitHub Pages"; the site is then at `https://ishiyumima.github.io/ishiyumi-mahjongg/`.
(Pages on a private repository needs a paid GitHub plan; public repositories are free.)

## 2. Your Namecheap domain

Namecheap > Domain List > Manage > **Advanced DNS** (the domain must use "Namecheap BasicDNS", not custom nameservers).
Delete the default parking records first (a `CNAME` for `www` to `parkingpage.namecheap.com`, a "URL Redirect Record"), then add:

| For | Type | Host | Value |
|---|---|---|---|
| the bare domain `example.com` | A | `@` | `185.199.108.153` |
| | A | `@` | `185.199.109.153` |
| | A | `@` | `185.199.110.153` |
| | A | `@` | `185.199.111.153` |
| optional, IPv6 | AAAA | `@` | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` (one record each) |
| `www.example.com` | CNAME | `www` | `ishiyumima.github.io` |
| only a subdomain, e.g. `play.example.com` | CNAME | `play` | `ishiyumima.github.io` |

(The value of a CNAME is your GitHub user name plus `.github.io`, without the repository name. Check the current IP addresses in GitHub's
documentation "Managing a custom domain for your GitHub Pages site".)

## 3. Tell GitHub the domain

Settings > Pages > **Custom domain**: enter `example.com` (or `www.example.com` / `play.example.com`), Save. GitHub checks the DNS
(minutes, sometimes up to a day). When it shows a green check, tick **Enforce HTTPS** (the certificate is created automatically).
With the Actions workflow no `CNAME` file is needed in the repository.

If you use the bare domain and `www`, enter one of them as the custom domain; GitHub redirects the other one.
Recommended: your account Settings > Pages > "Add a domain" verifies the domain with a TXT record, so nobody else can claim it.
