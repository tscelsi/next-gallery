import * as React from 'react';
import PropTypes from 'prop-types';
import Head from 'next/head';
import '../src/styles/globals.css';
import NavBar from '../src/components/NavBar';
import Footer from "../src/components/Footer";

// Each part of the site has its own colour, defined in globals.css.
const COLOURS = {
  '/photographs': 'sky',
  '/about': 'night',
  '/404': 'red',
  '/_error': 'red',
};

export default function MyApp(props) {

  const { Component, pageProps, router } = props;

  // The admin has its own simple layout, without the public site's navigation.
  if (router.pathname.startsWith('/admin')) return <Component {...pageProps} />;

  return (
    <div className="site" data-colour={COLOURS[router.pathname] || 'yellow'}>
      <Head>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
      </Head>
      <NavBar />
      <main>
        <Component {...pageProps} />
      </main>
      <Footer />
    </div>
  );
}

MyApp.propTypes = {
  Component: PropTypes.elementType.isRequired,
  pageProps: PropTypes.object.isRequired,
};
