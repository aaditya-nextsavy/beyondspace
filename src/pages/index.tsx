import Head from "next/head";
import Site from "@/components/Site";

export default function Home() {
  return (
    <>
      <Head>
        <title>Beyond Spaces — Interior &amp; spatial design studio</title>
        <meta
          name="description"
          content="An interior & spatial design studio led by Krupa Shah — rooms, objects and everything between."
        />
      </Head>
      <Site />
    </>
  );
}
