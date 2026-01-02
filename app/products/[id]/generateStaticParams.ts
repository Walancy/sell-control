// This file generates static params for all dynamic routes
// Required for static export

export async function generateStaticParams() {
    // Return empty array - pages will be generated on-demand
    return [];
}

export const dynamic = 'force-static';
export const dynamicParams = true;
