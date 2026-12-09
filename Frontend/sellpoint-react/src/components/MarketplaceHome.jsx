import React,{useEffect,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {ArrowRight,BookOpen,BriefcaseBusiness,Dumbbell,Gamepad2,Home as HomeIcon,Monitor,Search,Shirt,Sparkles,Store} from 'lucide-react';
import {catalogService} from '../services/catalogService';
import {addToCart} from '../services/cartHelper';
import ProductCard from './ProductCard';
import {IS_DEMO_MODE} from '../config/appConfig';
import DemoCustomerHeader from '../demo/DemoCustomerHeader';
import {useDemo} from '../demo/DemoProvider';
import {getPublicDemoStores} from '../demo/demoStoreService';
import './MarketplaceHome.css';

const icons={'Electronics':Monitor,'Home & Kitchen':HomeIcon,'Fashion':Shirt,'Sports & Outdoors':Dumbbell,'Beauty & Personal Care':Sparkles,'Books & Stationery':BookOpen,'Gaming':Gamepad2,'Office':BriefcaseBusiness};

function DemoStores(){
 const navigate=useNavigate(); const {demoState}=useDemo(); const stores=getPublicDemoStores(demoState).slice(0,3);
 if(!stores.length)return null;
 return <section className="market-section"><div className="market-heading"><div><small>SELLER COMMUNITY</small><h2>Meet our stores</h2><p>Discover independent sellers and explore their collections.</p></div><button onClick={()=>navigate('/stores')}>View all stores <ArrowRight size={15}/></button></div><div className="market-stores">{stores.map(store=><article key={store.vendorId}><span className="market-store-icon"><Store/></span><div><strong>{store.businessName}</strong><p>{store.tagline||store.city||'SellPoint seller'}</p><small>{store.publicProductCount} available products</small></div><button aria-label={'Visit '+store.businessName} onClick={()=>navigate('/store/'+store.vendorId)}><ArrowRight/></button></article>)}</div></section>;
}


function DemoPromotions(){
 const {demoState}=useDemo();
 const today=new Date();
 const dateKey=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
 const offers=(demoState.coupons||[]).filter(coupon=>coupon.isActive
   && (!coupon.startsAt||coupon.startsAt.slice(0,10)<=dateKey)
   && (!coupon.expiresAt||coupon.expiresAt.slice(0,10)>=dateKey)
   && (coupon.usageLimit==null||Number(coupon.usageCount||0)<Number(coupon.usageLimit))).slice(0,2);
 if(!offers.length)return null;
 return <section className="market-section market-promotions"><div className="market-heading"><div><small>DEMO MODE OFFERS</small><h2>Save on your next order</h2><p>Use an available sample coupon at checkout. Demo orders are simulated.</p></div></div><div className="market-promotion-list">{offers.map(coupon=><article key={coupon.couponId}><div><strong>{coupon.discountType==='percentage'?`${coupon.discountValue}% off`:`${Number(coupon.discountValue).toFixed(2)} off`}</strong><p>Use code <b>{coupon.code}</b>{Number(coupon.minimumSubtotal)>0?` on orders over ${Number(coupon.minimumSubtotal).toFixed(2)}`:''}</p></div><span>Demo offer</span></article>)}</div></section>;
}

function ApiHeader(){
 const navigate=useNavigate(); const [term,setTerm]=useState('');
 const submit=e=>{e.preventDefault();navigate(term.trim()?'/products?search='+encodeURIComponent(term.trim()):'/products');};
 return <header className="market-header"><button className="market-brand" onClick={()=>navigate('/')}>SellPoint</button><nav aria-label="Main navigation"><button className="selected" onClick={()=>navigate('/')}>Home</button><button onClick={()=>navigate('/products')}>Shop</button><a href="#market-categories">Categories</a></nav><form onSubmit={submit}><Search size={17}/><input aria-label="Search products" placeholder="Search products..." value={term} onChange={e=>setTerm(e.target.value)}/><button>Search</button></form><div><button onClick={()=>navigate('/cart')}>Cart</button>{localStorage.getItem('token')?<button onClick={()=>navigate('/customer-dashboard')}>My account</button>:<button onClick={()=>navigate('/login')}>Sign in</button>}</div></header>;
}

export default function MarketplaceHome(){
 const navigate=useNavigate(); const [categories,setCategories]=useState([]); const [featured,setFeatured]=useState([]); const [latest,setLatest]=useState([]); const [term,setTerm]=useState(''); const [loading,setLoading]=useState(true); const [error,setError]=useState('');
 useEffect(()=>{let live=true; (async()=>{try{const [cats,popular,recent]=await Promise.all([catalogService.getCategories(),catalogService.listProducts({sortBy:'Popularity',sortOrder:'DESC',pageNumber:1,pageSize:8}),catalogService.listProducts({sortBy:'CreatedDate',sortOrder:'DESC',pageNumber:1,pageSize:4})]);if(live){setCategories((cats||[]).filter(x=>x.isActive!==false).slice(0,8));setFeatured(popular.products||[]);setLatest(recent.products||[]);}}catch(e){console.error(e);if(live)setError('We could not load the marketplace. Please try again.');}finally{if(live)setLoading(false);}})();return()=>{live=false;};},[]);
 const search=e=>{e.preventDefault();navigate(term.trim()?'/products?search='+encodeURIComponent(term.trim()):'/products');};
 const add=async product=>{if(IS_DEMO_MODE&&product.variants?.length){navigate('/product/'+product.productId);return;}try{await addToCart(product,1);window.alert(product.productName+' added to cart.');}catch(e){window.alert(e.message||'Unable to add this product.');}};
 return <main className="market-home">{IS_DEMO_MODE?<DemoCustomerHeader/>:<ApiHeader/>}
 <section className="market-hero"><div><small>WELCOME TO SELLPOINT</small><h1>Discover products.<br/><span>Support great stores.</span></h1><p>Explore a growing collection of products from independent marketplace sellers, all in one place.</p><button onClick={()=>navigate('/products')}>Explore products <ArrowRight size={17}/></button>{IS_DEMO_MODE&&<button className="market-secondary" onClick={()=>navigate('/stores')}>Discover stores</button>}</div><div className="market-hero-art"><Store size={82}/></div></section>
 <div className="market-search"><form onSubmit={search}><Search/><input aria-label="Search marketplace" placeholder="What are you looking for today?" value={term} onChange={e=>setTerm(e.target.value)}/><button>Search products</button></form></div>
 <div className="market-content">
 <section className="market-section" id="market-categories"><div className="market-heading"><div><small>FIND YOUR NEXT FAVORITE</small><h2>Shop by category</h2><p>Browse collections and find what you need.</p></div><button onClick={()=>navigate('/products')}>All products <ArrowRight size={15}/></button></div>{loading?<p>Loading categories...</p>:categories.length?<div className="market-categories">{categories.map(c=>{const Icon=icons[c.categoryName]||Store;return <button key={c.categoryId} onClick={()=>navigate('/products?category='+c.categoryId)}><span><Icon/></span><strong>{c.categoryName}</strong><small>Explore collection <ArrowRight size={13}/></small></button>;})}</div>:<p>No categories are available yet.</p>}</section>
 <section className="market-section"><div className="market-heading"><div><small>POPULAR DISCOVERIES</small><h2>Featured products</h2><p>Explore products available across the marketplace.</p></div><button onClick={()=>navigate('/products')}>Shop all products <ArrowRight size={15}/></button></div>{error?<p role="alert">{error}</p>:loading?<p>Loading products...</p>:featured.length?<div className="market-products">{featured.map(p=><ProductCard key={p.productId} product={p} onAddToCart={add}/>)}</div>:<p className="market-empty">Products will appear here when available.</p>}</section>
 {IS_DEMO_MODE&&<DemoStores/>}
 {IS_DEMO_MODE&&<DemoPromotions/>}
 <section className="market-section"><div className="market-heading"><div><small>JUST ADDED</small><h2>New arrivals</h2><p>Take a look at the latest additions.</p></div></div>{loading?<p>Loading new arrivals...</p>:latest.length?<div className="market-products market-latest">{latest.map(p=><ProductCard key={p.productId} product={p} onAddToCart={add}/>)}</div>:<p>No new products yet.</p>}</section></div>
 <footer className="market-footer"><strong>SellPoint</strong><span>A marketplace for discovering products and independent sellers.</span><button onClick={()=>navigate('/products')}>Shop products</button></footer></main>;
}