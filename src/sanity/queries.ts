import { defineQuery } from 'groq';

const pageMetadata = `seoTitle, seoDescription, openGraph{
  title, description, "imageUrl": image.asset->url, imageAlt
}`;

export const settingsQuery = defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
  email, "socialLinks": coalesce(socialLinks[]{label, href}, [])
}`);

export const homeQuery = defineQuery(`*[_type == "home" && _id == "home"][0]{
  title, subtitle, content, ${pageMetadata}, es{subtitle, content, ${pageMetadata}}
}`);

export const sectionPagesQuery = defineQuery(`*[_type == "sectionPage" && _id in ["experiencePage", "projectsPage", "writingPage"]]{
  _id, title, cta, emptyMessage, ${pageMetadata}, es{title, cta, emptyMessage, ${pageMetadata}}
}`);

export const experienceQuery = defineQuery(`*[_type == "company"] | order(order asc, _id asc){
  _id, "company": title, "id": anchor.current, roles[]{_key, title, start, end, summary, es{title, summary}}
}`);

export const projectsQuery = defineQuery(`*[_type == "project"] | order(order asc, _id asc){
  _id, title, "id": coalesce(anchor.current, _id), description, href, es{title, description}
}`);

export const postsQuery = defineQuery(`*[
  _type == "post" && defined(slug.current) && slug.current != "" && defined(body[0])
] | order(date desc, _id asc){
  _id, "language": coalesce(language, "en"), title, "slug": slug.current, date, description, body,
  ${pageMetadata},
  "translationIds": *[_type == "translation.metadata" && ^._id in translations[].value._ref][0].translations[].value._ref
}`);
