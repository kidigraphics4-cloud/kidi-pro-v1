import React from "react";

interface PageProps {
  darkMode: boolean;
}

const PageContainer = ({ title, date, darkMode, children }: { title: string, date: string, darkMode: boolean, children: React.ReactNode }) => (
  <div className={`max-w-4xl mx-auto animate-fade-in ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>
    <div className="mb-12 border-b pb-8 border-current border-opacity-10">
      <h1 className="text-4xl md:text-5xl font-serif mb-4">{title}</h1>
      <p className="font-mono text-xs uppercase tracking-widest opacity-60">Last Updated: {date}</p>
    </div>
    <div className="space-y-8 font-sans leading-relaxed text-sm md:text-base opacity-90">
      {children}
    </div>
  </div>
);

export const FAQ = ({ darkMode }: PageProps) => {
  const faqs = [
    { q: "How is your beef shipped?", a: "All orders are flash-frozen and shipped in eco-friendly insulated boxes with dry ice to ensure they arrive frozen or perfectly chilled." },
    { q: "What does 'Grass-fed, Grain-finished' mean?", a: "Our cattle spend the majority of their lives roaming our Arkansas pastures eating native grasses. In the final months, they are provided a custom grain ration to ensure exceptional marbling and flavor." },
    { q: "How much freezer space do I need for a Quarter Beef?", a: "A quarter beef typically requires about 4-5 cubic feet of freezer space, which equates to a small chest freezer or half of a standard upright freezer." },
    { q: "Do you ship internationally?", a: "Currently, we only ship within the contiguous United States to guarantee the freshness and quality of our meat upon arrival." }
  ];

  return (
    <PageContainer title="Frequently Asked Questions" date="July 15, 2026" darkMode={darkMode}>
      <div className="grid gap-6">
        {faqs.map((faq, idx) => (
          <div key={idx} className={`p-6 border ${darkMode ? "bg-white/5 border-white/10" : "bg-black/5 border-black/10"}`}>
            <h3 className="font-bold text-lg mb-2 font-serif">{faq.q}</h3>
            <p className="opacity-80">{faq.a}</p>
          </div>
        ))}
      </div>
      <div className={`mt-10 p-6 border text-center ${darkMode ? "border-white/20 bg-white/5" : "border-[#800020]/20 bg-[#800020]/5"}`}>
        <p className="font-bold">Have a question not answered here?</p>
        <p className="opacity-80 text-sm mt-2">Reach out to our Butcher Hotline from the main menu.</p>
      </div>
    </PageContainer>
  );
};

export const ShippingPolicy = ({ darkMode }: PageProps) => (
  <PageContainer title="Shipping Policy" date="July 15, 2026" darkMode={darkMode}>
    <h2 className="text-2xl font-serif font-bold">1. Order Processing</h2>
    <p>Orders are processed and prepared for shipment on Mondays and Tuesdays to avoid weekend transit delays. If you place an order after Tuesday at 12 PM CST, it will be scheduled for the following Monday's shipment.</p>
    
    <h2 className="text-2xl font-serif font-bold mt-8">2. Shipping Methods</h2>
    <p>We use expedited shipping (1-3 days transit time) to ensure your cuts arrive in pristine condition. Your beef will arrive in our custom insulated packaging packed with dry ice. Please unpack and transfer to your freezer immediately upon receipt.</p>
    
    <h2 className="text-2xl font-serif font-bold mt-8">3. Shipping Rates</h2>
    <p>Standard flat rate shipping applies to all individual cuts and boxes. Our bulk shares (Quarter, Half, Whole) include complimentary shipping as a courtesy to our premium members.</p>
  </PageContainer>
);

export const ReturnsRefunds = ({ darkMode }: PageProps) => (
  <PageContainer title="Returns & Refunds" date="July 15, 2026" darkMode={darkMode}>
    <h2 className="text-2xl font-serif font-bold">Our Guarantee</h2>
    <p>We take immense pride in the quality of our heritage beef. If you are not fully satisfied with your order, we want to make it right.</p>

    <h2 className="text-2xl font-serif font-bold mt-8">Perishable Goods</h2>
    <p>Because our products are perishable, we cannot accept physical returns of the meat. However, if your order arrives damaged, thawed, or falls short of our premium standards, please contact us within 24 hours of delivery.</p>

    <h2 className="text-2xl font-serif font-bold mt-8">Refund Process</h2>
    <p>Refunds or replacements are evaluated on a case-by-case basis. We may request photographs of the packaging and product to help us improve our logistics and address the issue directly. Approved refunds are processed to the original payment method within 5-7 business days.</p>
  </PageContainer>
);

export const PrivacyPolicy = ({ darkMode }: PageProps) => (
  <PageContainer title="Privacy Policy" date="July 15, 2026" darkMode={darkMode}>
    <h2 className="text-2xl font-serif font-bold">Information Collection</h2>
    <p>We collect necessary information to process your orders, including your name, shipping address, and payment details. We also collect email addresses if you opt-in to our newsletters to keep you informed of restocks and ranch news.</p>
    
    <h2 className="text-2xl font-serif font-bold mt-8">Data Protection</h2>
    <p>Your payment information is tokenized and securely processed through our PCI-compliant payment gateway. We never store full credit card numbers on our servers or databases.</p>
    
    <h2 className="text-2xl font-serif font-bold mt-8">Third-Party Sharing</h2>
    <p>We never sell your personal data. We only share necessary information with our trusted shipping partners (such as FedEx or UPS) to ensure accurate delivery of your orders.</p>
  </PageContainer>
);

export const TermsOfService = ({ darkMode }: PageProps) => (
  <PageContainer title="Terms of Service" date="July 15, 2026" darkMode={darkMode}>
    <h2 className="text-2xl font-serif font-bold">1. Agreement to Terms</h2>
    <p>By accessing or using the Ranch Heritage Order Portal, you agree to be bound by these Terms of Service. If you disagree with any part of these terms, you may not access the service.</p>
    
    <h2 className="text-2xl font-serif font-bold mt-8">2. Product Availability</h2>
    <p>Due to the artisanal nature of heritage ranching, certain cuts and bulk shares are subject to availability. We reserve the right to limit quantities, delay fulfillment, or discontinue products without notice based on harvest schedules.</p>
    
    <h2 className="text-2xl font-serif font-bold mt-8">3. Pricing and Weights</h2>
    <p>All prices are subject to change based on market conditions. For bulk shares (Quarter, Half, Whole), the final price is determined by the hanging weight of the animal, as per industry standard. The estimated prices shown during reservation may fluctuate slightly from the final invoice.</p>
  </PageContainer>
);
