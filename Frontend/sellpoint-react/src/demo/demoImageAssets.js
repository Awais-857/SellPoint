// Curated Demo Mode photography. Images are served in responsive sizes by Unsplash.
  // These URLs are presentation-only; Demo data and marketplace behavior remain browser-local.
  const photo = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

  export const DEMO_CATEGORY_IMAGES = {
    Electronics: photo('photo-1498049794561-7780e7231661', 720),
    'Home & Kitchen': photo('photo-1556911220-bff31c812dba', 720),
    Fashion: photo('photo-1483985988355-763728e1935b', 720),
    'Sports & Outdoors': photo('photo-1517836357463-d25dfeac3438', 720),
    'Beauty & Personal Care': photo('photo-1608248543803-ba4f8c70ae0b', 720),
    'Books & Stationery': photo('photo-1455390582262-044cdead277a', 720),
    Gaming: photo('photo-1593305841991-05c297ba4575', 720),
    Office: photo('photo-1497366754035-f200968a6e72', 720)
  };

  export const DEMO_PRODUCT_IMAGES = {
    'Wireless Headphones': 'photo-1505740420928-5e560c06d30e',
    'Smart Watch': 'photo-1523275335684-37898b6baf30',
    'Bluetooth Speaker': 'photo-1608043152269-423dbba4e7e1',
    'USB-C Hub': 'photo-1586953208448-b95a79798f07',
    'Mechanical Keyboard': 'photo-1587829741301-dc798b83add3',
    'Desk Lamp': 'photo-1570974802254-4b0ad1a755f5',
    'Ceramic Dinner Set': 'photo-1578749556568-bc2c40e68b61',
    'Cotton Bedsheet Set': 'photo-1631049307264-da0ec9d70304',
    'Insulated Water Bottle': 'photo-1602143407151-7111542de6e8',
    'Storage Organizer': 'photo-1558997519-83ea9252edf8',
    'Classic Hoodie': 'photo-1556821840-3a63f95609a7',
    'Everyday Backpack': 'photo-1553062407-98eeb64c6a62',
    'Canvas Sneakers': 'photo-1542291026-7eec264c27ff',
    'Leather Wallet': 'photo-1627123424574-724758594e93',
    'Training Yoga Mat': 'photo-1544367567-0f2fcb009e0b',
    'Adjustable Dumbbells': 'photo-1583454110551-21f2fa2afe61',
    'Running Bottle': 'photo-1625708458528-802ec79b1ed8',
    'Resistance Bands Set': 'photo-1598289431512-b97b0917affc',
    'Daily Skincare Kit': 'photo-1608248543803-ba4f8c70ae0b',
    'Electric Toothbrush': 'photo-1609840114035-3c981b782dfe',
    'Travel Grooming Kit': 'photo-1621607512214-68297480165e',
    'Productivity Planner': 'photo-1531346878377-a5be20888e57',
    'Premium Notebook Set': 'photo-1517842645767-c639042777db',
    'Desk Pen Set': 'photo-1455390582262-044cdead277a',
    'Gaming Mouse': 'photo-1527814050087-3793815479db',
    'RGB Mouse Pad': 'photo-1612287230202-1db7aafd1c92',
    'Gaming Headset': 'photo-1592840496694-26d035b52b48',
    'Controller Charging Dock': 'photo-1593305841991-05c297ba4575',
    'Ergonomic Office Chair': 'photo-1750306957820-f778b67c4e13',
    'Monitor Stand': 'photo-1527443224154-c4a3942d3acf',
    'Wireless Presenter': 'photo-1587829741301-dc798b83add3',
    'Laptop Sleeve': 'photo-1496181133206-80ce9b88a853',
    'Everyday Cotton T-Shirt': 'photo-1521572163474-6864f9cf17ab',
    'Classic Denim Jacket': 'photo-1543076447-215ad9ba6923',
    'Creative Writing Journal': 'photo-1517842645767-c639042777db',
    'Study Notes Bundle': 'photo-1455390582262-044cdead277a',
    'Gaming Controller': 'photo-1592840496694-26d035b52b48',
    'Extended Gaming Mouse Pad': 'photo-1593305841991-05c297ba4575'
  };

  export const getDemoProductImage = productName => {
    const id = DEMO_PRODUCT_IMAGES[productName];
    return id ? photo(id, 900) : DEMO_CATEGORY_IMAGES.Electronics;
  };

  export const DEMO_STORE_BANNERS = {
    101: photo('photo-1498049794561-7780e7231661', 1500),
    102: photo('photo-1556911220-bff31c812dba', 1500),
    103: photo('photo-1517836357463-d25dfeac3438', 1500)
  };

  const logoSvg = (initials, background, foreground) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="34" fill="${background}"/><path d="M36 42h88v18H36zm0 29h58v18H36zm0 29h72v18H36z" fill="${foreground}" opacity=".18"/><text x="80" y="99" text-anchor="middle" font-family="Arial,sans-serif" font-size="54" font-weight="700" fill="${foreground}">${initials}</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  };

  export const DEMO_STORE_LOGOS = {
    101: logoSvg('N', '#e7f0ff', '#2458a6'),
    102: logoSvg('UH', '#eaf5ed', '#276744'),
    103: logoSvg('P', '#fff0e5', '#a54d20')
  };
