import ShopPortalCatalog from './ShopPortalCatalog'; // lst-shop-portal-catalog-v1
import ShopClientOrders from './ShopClientOrders'; // lst-shop-client-orders-v1
import React, { useId, useRef, useState } from 'react';
import { ShoppingBag, ArrowRight, X } from 'lucide-react';
import './shop-coming-soon.css';

const base = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const brands = [
  { id: 'balmain', name: 'BALMAIN HAIR', desc: 'Lujo capilar', files: [
    '247040a2-1bf7-4051-836d-c361b9d18161/b76dbcac-d58d-4e1f-9883-70eb87650750.webp',
    '4cd4fd0c-1607-4baf-917c-c2df93ea0068/6bec75d1-3be8-4cbb-b50d-7b351641d8b1.webp',
    'bb51bc97-a22b-45e6-8ba6-6ce530c6f336/8eb00d07-f94b-4071-83fa-0abd719e0f2f.webp',
  ]},
  { id: 'authentic', name: 'AUTHENTIC BEAUTY CONCEPT', desc: 'Belleza auténtica', files: [
    'd2c8a57a-bf08-420f-bc77-deca1dabd5c5/ddbea9a6-d862-42e8-91cf-ac6f690f37ed.webp',
    '6b114e53-8346-4e22-9342-0a866ad1e90f/00cfaad3-124e-40fa-9dd6-95bbc9021050.webp',
    '7c1dda41-1c5b-48b7-b820-c61e4a7c213f/441b7113-95d1-470a-88db-8d44f21be9df.webp',
  ]},
  { id: 'blondme', name: 'BLONDME', desc: 'Especialistas en rubios', files: [
    '481a802c-34be-4334-9d2a-21004f840a9c/f29fbcd3-9266-410e-a51e-d9edf48dc07a.webp',
    'eec88223-3820-4f30-8f6b-d8082157ff12/c36237da-e4a7-45d5-8de5-86a49c5a03ea.webp',
    '6adcf13e-0c51-43cb-ad02-9970b163ebd8/1e8c4c68-a3ca-4e3a-9f4c-97540fd0635f.webp',
  ]},
  { id: 'stmnt', name: 'STMNT', desc: 'Grooming & Styling', files: [
    '8afaadde-b5b8-45d0-9f86-78c234794bcb/83859818-34df-40fc-95cc-789ef75b0383.webp',
    'a3d773e0-dd5f-47e5-8d67-7cc777705ad1/1a3e0e11-808d-4ec9-8fe9-fb7faaff5b71.webp',
    '15f90930-156d-4bc3-80f3-9d9812b78cc2/adfd61db-5140-4bc3-b899-f7f1e5dbab0c.webp',
  ]},
] as const;

function ProductPhoto({ path }: { path: string }) {
  const [failed, setFailed] = useState(false);
  if (!base || failed) return null;
  return <img alt="" decoding="async" loading="lazy"
    src={base + '/storage/v1/object/public/product-images/' + path}
    onError={() => setFailed(true)} />;
}

const campaignPhotos = {"balmain":"shop-campaign/balmain.jpg","authentic":"shop-campaign/authentic.jpg","blondme":"shop-campaign/blondme.jpg","stmnt":"shop-campaign/stmnt.jpg"};
function BrandCard({ brand }: { brand: typeof brands[number] }) {
  const [campaignFailed, setCampaignFailed] = useState(false);
  return <article className={'lst-shop-brand lst-shop-' + brand.id}>
    <div className="lst-shop-brand-art" aria-hidden="true">
      {campaignFailed ? brand.files.map(path => <ProductPhoto key={path} path={path}/>) : <img className="lst-shop-photo" src={campaignPhotos[brand.id].startsWith("https:") ? campaignPhotos[brand.id] : import.meta.env.BASE_URL + campaignPhotos[brand.id]} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setCampaignFailed(true)} />}
    </div>
    <div className="lst-shop-brand-caption"><h3>{brand.name}</h3><p>{brand.desc}</p></div>
  </article>;
}

export default function ShopComingSoon({ admin = false, dialogRef }: { admin?: boolean; dialogRef?: React.RefObject<HTMLDialogElement | null> }) {
  const ownDialog = useRef<HTMLDialogElement>(null);
  const dialog = dialogRef ?? ownDialog;
  const titleId = useId();
  const Wrapper = dialogRef ? "div" : "section";
  return <Wrapper className={dialogRef ? undefined : "lst-shop-entry" + (admin ? " lst-shop-entry-admin" : "")} aria-label={dialogRef ? undefined : "L’Studio Shop"}>
    {!dialogRef && <>
    <div className="lst-shop-intro">
      <span className="lst-shop-bag"><ShoppingBag size={21} aria-hidden="true"/></span>
      <div><h2>{admin ? 'Tienda online · L’Studio Shop' : 'L’Studio Shop'}</h2>
      <p>{admin ? 'En preparación · Pedidos desactivados' : 'Click & Collect · Próximamente'}</p></div>
    </div>
    {admin && <p className="lst-shop-help">Completa tu inventario con los precios y fotografías habituales. Esta primera versión es la portada pública; no permite comprar ni reservar. La apertura y el panel de pedidos se incorporarán después de comprobar el sistema de reservas con Caja.</p>}
    <button className="lst-shop-open" type="button" onClick={() => dialog.current?.showModal()}>
      {admin ? 'Vista previa de la tienda' : 'Visitar tienda online'} <ArrowRight size={17} aria-hidden="true"/>
    </button>
    </>}
    <dialog ref={dialog} className="lst-shop-dialog" aria-labelledby={titleId}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="lst-shop-main">
        <button type="button" className="lst-shop-close" aria-label="Cerrar tienda" onClick={() => dialog.current?.close()}>
          <X size={21} aria-hidden="true"/>
        </button>
        <header className="lst-shop-heading">
          <h2 id={titleId}>L’Studio Shop</h2>
          <p>THE HAIR BEAUTY BOUTIQUE</p>
        </header>
        {!admin && dialogRef && <ShopClientOrders />}
        <ShopPortalCatalog admin={admin} privatePortal={!!dialogRef}>
        <div className="lst-shop-brands">{brands.map(brand => <BrandCard key={brand.id} brand={brand}/>)}</div>
        <footer className="lst-shop-footer">
          <h3>Próximamente</h3>
          <p>El cuidado profesional de tu cabello, también en casa.</p>
          <div className="lst-shop-collect"><ShoppingBag size={21} aria-hidden="true"/> CLICK &amp; COLLECT</div>
          <p>Reserva online · Recoge y paga en el Studio</p>
          <small>Estamos preparando la tienda. Los pedidos aún no están disponibles.</small>
        </footer>
        </ShopPortalCatalog>
      </div>
    </dialog>
  </Wrapper>;
}

// lst-shop-campaign-v2

// lst-shop-portal-nav-v1
