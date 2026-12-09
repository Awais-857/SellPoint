import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { IS_DEMO_MODE } from '../config/appConfig';
import CustomerHeader from './CustomerHeader';
import DemoCustomerHeader from '../demo/DemoCustomerHeader';
import CustomerFooter from './CustomerFooter';
import './CustomerPublicPages.css';

const pages = {
  about: { eyebrow: 'ABOUT SELLPOINT', title: 'A marketplace project built around discovery', intro: 'SellPoint is a university final-year project exploring how a multi-vendor marketplace can bring customers, independent sellers and administrators into one application.', sections: [
    ['What the project includes', 'Customers can discover products and stores, manage a cart and wishlist, and review their orders. Vendors have tools to manage products and orders, while administrators oversee marketplace operations.'],
    ['Two ways to explore', 'SellPoint includes an API Mode connected to an ASP.NET Core backend and SQL Server, as well as a separate Demo Mode that uses local sample data to demonstrate the application without requiring the API.'],
    ['Project status', 'This is an educational portfolio project. Features are developed and reviewed incrementally; not every marketplace feature should be treated as a live commercial service.']
  ]},
  support: { eyebrow: 'CUSTOMER SUPPORT', title: 'How can we help?', intro: 'This project provides a demonstration of common marketplace journeys. The guidance below explains the main customer areas represented in SellPoint.', sections: [
    ['Accounts', 'Create an account or sign in to access customer account features. Some actions, including orders and wishlist access in API Mode, require a customer account.'],
    ['Finding products and stores', 'Use Shop, Categories and Stores to browse available products. A store page shows public store information and products currently available in the marketplace.'],
    ['Cart, checkout and orders', 'The cart lets you review selected products. Checkout and order-related behavior depends on the active operating mode and configured backend services. Demo Mode checkout is simulated; no real payment or shipment is made.'],
    ['Project feedback', 'For questions about this student project or to report a reproducible issue, use the project repository linked on the Contact Us page.']
  ]},
  contact: { eyebrow: 'CONTACT', title: 'Contact the project', intro: 'SellPoint is a personal university project, not a staffed customer service operation. For project feedback, technical questions or bug reports, please use the public repository.', sections: [
    ['GitHub repository', 'Open the SellPoint repository to review the source code, report an issue or follow development.'],
    ['Before reporting an issue', 'Include the page or workflow, steps to reproduce the problem, what you expected to happen and what happened instead. Do not include passwords, tokens or private personal information.']
  ]},
  privacy: { eyebrow: 'PRIVACY', title: 'Privacy information', intro: 'This page describes the main data-handling approach of this educational project. It is not a substitute for a formal privacy notice for a commercial service.', sections: [
    ['Information entered into the application', 'In API Mode, account and marketplace information entered into the application may be sent to the configured SellPoint API and stored in its SQL Server database to support account, product, cart, wishlist and order features. Do not use real sensitive or financial information when testing this project.'],
    ['Authentication', 'API Mode uses account authentication and JWT-based access. Keep login details private and sign out on shared devices. This page does not make claims about hosting-provider retention or security controls beyond the application implementation.'],
    ['Demo Mode', 'Demo Mode uses fictional sample records and browser-based storage for temporary demonstration state. Demo changes are local to the browser and can be cleared using the available demo reset controls.'],
    ['Third-party services', 'The project may be hosted using third-party development and hosting platforms. Their own privacy practices apply when you visit those services. This page does not claim that no third-party processing occurs.'],
    ['Questions', 'For project-related privacy questions, use the GitHub repository linked on the Contact Us page.']
  ]},
  terms: { eyebrow: 'TERMS', title: 'Project use and terms', intro: 'SellPoint is an educational software project provided for learning, demonstration and portfolio review.', sections: [
    ['Demonstration purpose', 'The application is not presented as a fully operated commercial marketplace. Availability and behavior may change while the project is being developed.'],
    ['Accounts and sample data', 'Use test information when exploring the project. Do not submit sensitive personal, payment or confidential information. Demo Mode uses sample data and simulated checkout/order behavior.'],
    ['Orders and payments', 'Demo Mode does not process real payments or arrange real shipping. API Mode behavior depends on the backend and configuration available for the demonstration. Do not assume a displayed order represents a real purchase.'],
    ['Acceptable use', 'Do not attempt to access another user account or data, interfere with the application, or use the project to submit unlawful or harmful content.'],
    ['Changes', 'Project features, content and these notes may be updated as part of ongoing development.']
  ]}
};

export default function CustomerInfoPage() {
  const location = useLocation();
  const page = location.pathname.replace(/^\//, '') || 'about';
  const navigate = useNavigate();
  const content = pages[page] || pages.about;
  return <main className="sp-public-page">
    {IS_DEMO_MODE ? <DemoCustomerHeader /> : <CustomerHeader />}
    <article className="sp-public-content sp-info-content">
      <p className="sp-public-eyebrow">{content.eyebrow}</p><h1>{content.title}</h1><p className="sp-public-intro">{content.intro}</p>
      {content.sections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p>{page === 'contact' && heading === 'GitHub repository' && <p><a href="https://github.com/Awais-857/SellPoint" target="_blank" rel="noreferrer">github.com/Awais-857/SellPoint</a></p>}</section>)}
      <button className="sp-public-card-button" onClick={() => navigate('/')}>Back to marketplace</button>
    </article>
    <CustomerFooter />
  </main>;
}