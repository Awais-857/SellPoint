import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { IS_DEMO_MODE } from '../config/appConfig';
import CustomerHeader from './CustomerHeader';
import DemoCustomerHeader from '../demo/DemoCustomerHeader';
import CustomerFooter from './CustomerFooter';
import './CustomerPublicPages.css';

const pages = {
  about: {
    eyebrow: 'ABOUT SELLPOINT',
    title: 'A marketplace built around discovery',
    intro: 'SellPoint brings product discovery, independent stores and marketplace management together in one application.',
    sections: [
      ['Discover products and stores', 'Explore marketplace products, browse categories and find stores in one place. Customer features include a shopping cart, wishlist and tools for managing orders and account details.'],
      ['Tools for marketplace teams', 'Vendors can manage their store, product listings and customer orders. Administrators can oversee marketplace activity, including vendors, products, orders, reviews and other operational areas.'],
      ['Explore at your own pace', 'The public demonstration uses fictional sample data and simulated sessions, so you can explore the Customer, Vendor and Admin experiences without creating an account.']
    ]
  },
  support: {
    eyebrow: 'CUSTOMER SUPPORT',
    title: 'Help using SellPoint',
    intro: 'Find a quick guide to the main areas of the marketplace and what to expect when exploring the public demonstration.',
    sections: [
      ['Browse products and stores', 'Use the shop, category and store pages to explore the available catalogue. Select a product or store to view its details and the information provided in the demonstration.'],
      ['Your account and wishlist', 'Account features are available after signing in in API Mode. In the public Demo Mode, choose the Customer role to use a simulated customer session and explore sample account information.'],
      ['Cart, checkout and orders', 'Review selected products in your cart before continuing to checkout. Demo Mode simulates checkout and order-related activity; it does not create a real purchase, payment or shipment. API Mode uses the configured backend for supported workflows.'],
      ['Returns and reviews', 'Where available, use your order and account pages to review order information, submit product feedback or explore return-related workflows. Available actions can differ between API Mode and Demo Mode.'],
      ['Report a problem', 'If something does not work as expected, visit the Contact page and report the issue through the project repository. Include the page, steps to reproduce the problem and what you expected to happen.']
    ]
  },
  contact: {
    eyebrow: 'CONTACT',
    title: 'Get in touch about SellPoint',
    intro: 'SellPoint is a portfolio project rather than a staffed customer-support service. The project repository is the best place to share feedback, ask technical questions or report a problem.',
    sections: [
      ['Project repository', 'Visit the SellPoint repository to review the source code, follow development or open an issue about the application.'],
      ['How to report an issue', 'Describe the page or workflow, list the steps that reproduce the problem and explain what happened compared with what you expected. Add screenshots when they help explain the issue.'],
      ['Keep your information private', 'Do not include passwords, authentication tokens, payment details or other private personal information in public issues or discussions.']
    ]
  },
  privacy: {
    eyebrow: 'PRIVACY',
    title: 'Privacy and data use',
    intro: 'This page summarises how information may be handled when using SellPoint. It describes the application’s current API and Demo modes and is not a formal privacy notice for a commercial service.',
    sections: [
      ['Information used in API Mode', 'When API Mode is connected to a backend, information you enter for supported features—such as account details, product information, cart contents and orders—is sent to the configured SellPoint API. The backend may store the information needed to provide those features in its SQL Server database.'],
      ['Demo Mode and browser storage', 'Demo Mode uses fictional sample records and stores demonstration state and the simulated session in your browser’s local storage. Changes are local to that browser. Use the available Demo reset controls to clear SellPoint demonstration data. Clearing browser storage also removes locally stored Demo data.'],
      ['Authentication and account safety', 'API Mode uses account authentication and JWT-based access. Demo Mode uses simulated sessions and does not create a real account. Never share your password or authentication tokens, and avoid using real sensitive information when exploring the project.'],
      ['Payments and sensitive information', 'Demo checkout and payment-related actions are simulations; they do not process real payments. Do not enter payment-card details or other sensitive financial information into the demonstration.'],
      ['Hosting and third-party services', 'The application may be accessed through third-party hosting and development platforms. Those providers may process technical information under their own privacy terms. This page does not describe or replace the privacy policies of those providers.'],
      ['Questions', 'For questions about the project’s data handling, use the project repository linked on the Contact page. Do not post personal or confidential information in a public issue.']
    ]
  },
  terms: {
    eyebrow: 'TERMS',
    title: 'Terms of use',
    intro: 'SellPoint is provided as an educational and portfolio demonstration of a multi-vendor marketplace. Please read these notes before using the application.',
    sections: [
      ['Demonstration use', 'The public Demo Mode is intended for exploring the application’s supported workflows. It uses fictional sample data and simulated sessions. Features, sample records and availability may change as the project develops.'],
      ['No real purchases in Demo Mode', 'Demo checkout, payment, refund and order-related actions are simulations. They do not create a real purchase, charge, refund, delivery or shipment. Do not treat demonstration records or statuses as evidence of a real transaction.'],
      ['Use test information', 'Use fictional or non-sensitive information when exploring the application. Do not submit passwords you use elsewhere, payment-card details or confidential personal information.'],
      ['Responsible use', 'Do not attempt to access another person’s account or information, interfere with the application, bypass access controls or use SellPoint to submit unlawful or harmful content.'],
      ['Availability and changes', 'SellPoint is a developing portfolio project and is provided without a promise of uninterrupted availability or continued support. Features, content and these terms may be updated as the project evolves.']
    ]
  }
};

export default function CustomerInfoPage() {
  const location = useLocation();
  const page = location.pathname.replace(/^\\//, '') || 'about';
  const navigate = useNavigate();
  const content = pages[page] || pages.about;
  return <main className="sp-public-page">
    {IS_DEMO_MODE ? <DemoCustomerHeader /> : <CustomerHeader />}
    <article className="sp-public-content sp-info-content">
      <p className="sp-public-eyebrow">{content.eyebrow}</p><h1>{content.title}</h1><p className="sp-public-intro">{content.intro}</p>
      {content.sections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p>{page === 'contact' && heading === 'Project repository' && <p><a href="https://github.com/Awais-857/SellPoint" target="_blank" rel="noreferrer">github.com/Awais-857/SellPoint</a></p>}</section>)}
      <button className="sp-public-card-button" onClick={() => navigate('/')}>Back to marketplace</button>
    </article>
    <CustomerFooter />
  </main>;
}