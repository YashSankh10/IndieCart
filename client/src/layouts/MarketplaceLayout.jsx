import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/navigation/Footer';
import SearchOverlay from '../components/navigation/SearchOverlay';
import BagDrawer from '../components/navigation/BagDrawer';
import QuickViewModal from '../components/product/QuickViewModal';

export default function MarketplaceLayout() {
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    api
      .get('/catalog/home')
      .then((res) => setBanner(res.data.content))
      .catch(() => {});
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar campaignBanner={banner} />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
      <SearchOverlay />
      <BagDrawer />
      <QuickViewModal />
    </div>
  );
}
