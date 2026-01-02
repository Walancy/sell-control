import ClientPage from './ClientPage';

export async function generateStaticParams() {
    console.log("Generating static params for brands/[id]");
    return [{ id: '1' }];
}

export default function Page() {
    return <ClientPage />;
}
