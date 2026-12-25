import { useEffect } from 'react';

const SITE_TITLE = 'PICT NSS Unit - Not Me, But You';

// Names the browser tab after the page; without a title it shows the site name
const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | PICT NSS Unit` : SITE_TITLE;
  }, [title]);
};

export default usePageTitle;
