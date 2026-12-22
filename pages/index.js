// Route the production homepage to the buildless Aduanefie marketplace UI.
// Legacy module links enter the equivalent new market context; location and
// serviceability are still confirmed by the marketplace before listings load.
export default function Home() {
  return null;
}

export const getServerSideProps = async ({ query }) => {
  const rawModule = query.module || query.module_id;
  const moduleId = Number(Array.isArray(rawModule) ? rawModule[0] : rawModule);
  const contexts = {
    1: '/market/nearby',
    2: '/market/bulk',
    4: '/market/bulk?section=equipment',
    5: '/market/nearby?section=inputs',
    6: '/market/nearby?section=services',
    7: '/market/bulk?section=freight',
  };
  const route = contexts[moduleId] || '';
  const destination = `/marketplace-next/index.html${route ? `#${route}` : ''}`;

  return { redirect: { destination, permanent: false } };
};
