const { footerFragment } = inject();
let state: any = {};

When('the user visits {string} link for {string}', async (linkName: string, item: string) => {
  await footerFragment.goToFooterLink(item, linkName);
});

Then('the title should be {string} in the {string} page title', async (expectedTitle: string, item: string) => {
  await footerFragment.validatePageTitle(item, expectedTitle);
});
