// The site's navigation, in one place. The header, the mobile menu and the
// footer all read this list, so they can never disagree.
//
// Rule: an entry is added only once its route exists. A test resolves every
// entry against the route table and fails on a link to a page that is missing.
//
//   route   the name of the route in routes.js
//   label   the words shown to the learner
//   header  shown in the header and the mobile menu
//   footer  shown in the footer
export const navigation = Object.freeze([
  { route: 'home', label: 'Home', header: true, footer: true },
  { route: 'learn', label: 'Curriculum', header: true, footer: true },
  { route: 'playground', label: 'Playground', header: true, footer: true },
  { route: 'interview', label: 'Interview', header: true, footer: true },
  { route: 'review', label: 'Revision', header: true, footer: true },
  { route: 'dashboard', label: 'Dashboard', header: true, footer: true },
  { route: 'search', label: 'Search', header: true, footer: true },
  { route: 'glossary', label: 'Glossary', header: false, footer: true },
  { route: 'styleguide', label: 'Styleguide', header: false, footer: true },
])

export const headerNavigation = navigation.filter((item) => item.header)
export const footerNavigation = navigation.filter((item) => item.footer)
