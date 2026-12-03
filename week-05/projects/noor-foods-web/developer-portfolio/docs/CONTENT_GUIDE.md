# Updating portfolio content

## Profile, education and experience

Edit `data/profile.json` using the public name, email, location and profile links in the résumé. Keep the page title, hero, social metadata, accessible labels and structured data in `index.html` consistent with those changes. Record education and roles in `data/education.json` and `data/experience.json`. Retain the actual employment type and dates. A course, internship and personal project belong in different records.

## Projects

Edit `data/project-catalog.json`. Start with a record in the same category and supply a unique identifier, project title, status, concise overview, technology list and the facts needed for its case study. Use the field names already present. Keep identifiers stable when renaming a project. Only publish a stack, endpoint, validation rule or result that can be checked in the project source, a deployment or the résumé.

Preview the feature view, all-projects index, matching category filter and detail dialog after each change. URLs should point to an accessible repository, live project or project documentation. Leave optional fields empty when the asset or link is unavailable. Label generated diagrams as architecture illustrations. Screenshots should show the software described in the case study.

## Skills and training

Group skills in `data/skills.json` by the work that demonstrates them. Keep upcoming technologies in the learning records until there is evidence of experience. Update `data/learning.json` for a program or module change. Record the course outline separately from the owner's evidence of progress, such as a completed assignment. Compare the record with the [official program](https://fde-program.edversity.ai/).

## Certificates and résumé

Add a verified certificate to `data/certifications.json` with its name, issuer, issue date where available and the authentic credential link or preview image. Leave an empty collection when no credential is ready for publication. Check focus return and Escape behavior if the new record exposes a preview.

When replacing the PDF, verify its public contact information and the text it actually contains. Update the bundled résumé file, the descriptive download filename and the source record together. Build the site and open the downloaded PDF from both the hero and navigation actions.

## Contact and verification

The email draft path needs a public recipient and a visitor's configured mail application. Keep the copy-email action alongside it. To enable Formspree, set `VITE_CONTACT_ENDPOINT` in `.env.local` or the hosting project's build environment to the form's public HTTPS URL in the form `https://formspree.io/f/FORM_ID`. Use the actual alphanumeric ID from the provider. Configure spam filtering and the permitted site domain at the provider, and rebuild. Leave the variable empty to use email drafts. Use intercepted responses for delivery tests. A successful email draft launch is distinct from confirmation of server delivery.

Review [content evidence and missing inputs](CONTENT_EVIDENCE.md) before adding claims, update the changelog and rerun the tests relevant to the change. Keep previous records and source documents available for future corrections.
