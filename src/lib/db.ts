import { Product, Department } from '@/types';
import { DEPARTMENTS } from './departments';
import productsData from '../../data/products.json';
import { supabase, isSupabaseConfigured } from './supabase';
import { searchProductsSmart } from './search';

const localProducts: Product[] = productsData as unknown as Product[];

const PRODUCTS_CACHE_TTL_MS = 60_000;
const SUPABASE_COOLDOWN_MS = 60_000;

let cachedProducts: Product[] | null = null;
let cachedProductsAt = 0;
let supabaseCooldownUntil = 0;
let inFlightProductsPromise: Promise<Product[]> | null = null;

function isSupabaseAvailableNow(): boolean {
  return Boolean(isSupabaseConfigured && supabase && Date.now() >= supabaseCooldownUntil);
}

function markSupabaseUnavailable() {
  supabaseCooldownUntil = Date.now() + SUPABASE_COOLDOWN_MS;
}

/**
 * Converte um registro do Supabase para o formato tipado Product
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRowToProduct(row: any): Product {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
    unit: row.unit || 'UN',
    departmentId: row.department_id,
    departmentName: row.department_name,
    category: row.category,
    brand: row.brand,
    inStock: Boolean(row.in_stock),
    stockBadge: row.stock_badge,
    featured: Boolean(row.featured),
    images: Array.isArray(row.images) ? row.images : [],
    technicalSpecs: row.technical_specs || {},
    applications: Array.isArray(row.applications) ? row.applications : [],
    warranty: row.warranty,
    relatedSkus: Array.isArray(row.related_skus) ? row.related_skus : [],
    variationType: row.variation_type || undefined,
    variations: Array.isArray(row.variations) ? row.variations : [],
    detailedDescription: row.detailed_description || undefined,
    yieldInfo: row.yield_info || undefined,
    faq: Array.isArray(row.faq) ? row.faq : undefined,
  };
}

/**
 * Retorna todos os produtos ativos (do Supabase ou fallback local)
 * Com cache em memória (60s), deduplicação de requisições concorrentes
 * e cooldown em caso de indisponibilidade do Supabase.
 */
export async function getAllProducts(): Promise<Product[]> {
  if (cachedProducts && Date.now() - cachedProductsAt < PRODUCTS_CACHE_TTL_MS) {
    return cachedProducts;
  }

  if (!isSupabaseAvailableNow() || !supabase) {
    return localProducts;
  }

  if (inFlightProductsPromise) {
    return inFlightProductsPromise;
  }

  inFlightProductsPromise = (async () => {
    try {
      const { data, error } = await supabase
        .from('produtos')
        .select('*')
        .order('name');
      if (!error && data && data.length > 0) {
        const mapped = data.map(mapRowToProduct);
        cachedProducts = mapped;
        cachedProductsAt = Date.now();
        return mapped;
      }
      if (error) {
        console.warn('Erro ao consultar Supabase, utilizando dados locais:', error.message);
        markSupabaseUnavailable();
      }
    } catch (e) {
      console.warn('Erro ao consultar Supabase, utilizando dados locais:', e);
      markSupabaseUnavailable();
    }
    return localProducts;
  })().finally(() => {
    inFlightProductsPromise = null;
  });

  return inFlightProductsPromise;
}

/**
 * Busca um produto pelo seu slug amigável
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (cachedProducts && Date.now() - cachedProductsAt < PRODUCTS_CACHE_TTL_MS) {
    return cachedProducts.find((p) => p.slug === slug) || null;
  }

  if (isSupabaseAvailableNow() && supabase) {
    try {
      const { data, error } = await supabase
        .from('produtos')
        .select('*')
        .eq('slug', slug)
        .single();
      if (!error && data) {
        return mapRowToProduct(data);
      }
      if (error && error.code !== 'PGRST116') {
        markSupabaseUnavailable();
      }
    } catch (e) {
      console.warn('Erro ao buscar produto por slug no Supabase:', e);
      markSupabaseUnavailable();
    }
  }
  const product = localProducts.find((p) => p.slug === slug);
  return product || null;
}

/**
 * Busca um produto pelo código SKU
 */
export async function getProductBySku(sku: string): Promise<Product | null> {
  if (cachedProducts && Date.now() - cachedProductsAt < PRODUCTS_CACHE_TTL_MS) {
    return cachedProducts.find((p) => p.sku === sku) || null;
  }

  if (isSupabaseAvailableNow() && supabase) {
    try {
      const { data, error } = await supabase
        .from('produtos')
        .select('*')
        .eq('sku', sku)
        .single();
      if (!error && data) {
        return mapRowToProduct(data);
      }
      if (error && error.code !== 'PGRST116') {
        markSupabaseUnavailable();
      }
    } catch (e) {
      console.warn('Erro ao buscar produto por SKU no Supabase:', e);
      markSupabaseUnavailable();
    }
  }
  const product = localProducts.find((p) => p.sku === sku);
  return product || null;
}

/**
 * Retorna os produtos marcados como destaque para a Home
 */
export async function getFeaturedProducts(): Promise<Product[]> {
  const products = await getAllProducts();
  return products.filter((p) => p.featured);
}

/**
 * Retorna os produtos para a seção de Novidades
 */
export async function getNewProducts(limit: number = 20): Promise<Product[]> {
  const products = await getAllProducts();
  const prioritySkus = ['20101', '20201', '20301', '20401', '100510', '100511', '100605', '100607', '100104'];
  const prioritized = products.filter((p) => prioritySkus.includes(p.sku));
  const remaining = products.filter((p) => !prioritySkus.includes(p.sku));
  return [...prioritized, ...remaining].slice(0, limit);
}

/**
 * Retorna os produtos pertencentes a um departamento específico
 */
export async function getProductsByDepartment(departmentId: string): Promise<Product[]> {
  const products = await getAllProducts();
  return products.filter((p) => p.departmentId === departmentId);
}

/**
 * Retorna produtos relacionados / compre junto
 */
export async function getRelatedProducts(product: Product, limit: number = 4): Promise<Product[]> {
  const allProducts = await getAllProducts();
  if (product.relatedSkus && product.relatedSkus.length > 0) {
    const related = allProducts.filter((p) => product.relatedSkus?.includes(p.sku));
    if (related.length > 0) return related.slice(0, limit);
  }
  // Fallback: produtos do mesmo departamento
  return allProducts
    .filter((p) => p.departmentId === product.departmentId && p.id !== product.id)
    .slice(0, limit);
}

/**
 * Busca flexível com filtros múltiplos (texto, departamento, marca)
 */
export async function searchProducts(params: {
  query?: string;
  departmentId?: string;
  brand?: string;
  sortBy?: 'price-asc' | 'price-desc' | 'name-asc' | 'featured';
  minPrice?: number;
  maxPrice?: number;
}): Promise<Product[]> {
  const allProducts = await getAllProducts();
  let filtered = [...allProducts];

  if (params.departmentId && params.departmentId !== 'todos') {
    filtered = filtered.filter((p) => p.departmentId === params.departmentId);
  }

  if (params.brand && params.brand !== 'todas') {
    const bQuery = params.brand.toLowerCase();
    filtered = filtered.filter(
      (p) => p.brand.toLowerCase() === bQuery || p.brand.toLowerCase().includes(bQuery)
    );
  }

  if (params.minPrice !== undefined && !isNaN(params.minPrice)) {
    filtered = filtered.filter((p) => p.price !== null && p.price >= params.minPrice!);
  }

  if (params.maxPrice !== undefined && !isNaN(params.maxPrice)) {
    filtered = filtered.filter((p) => p.price !== null && p.price <= params.maxPrice!);
  }

  if (params.query && params.query.trim()) {
    filtered = searchProductsSmart(filtered, params.query.trim());
  }

  if (params.sortBy && params.sortBy !== 'featured') {
    switch (params.sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
        break;
      case 'price-desc':
        filtered.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
        break;
    }
  } else if (!params.query || !params.query.trim()) {
    // Se não há termo de busca, mantém o padrão com produtos em destaque primeiro
    filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }
  // Se há termo de busca e a ordenação é 'featured' (padrão), preserva o ranqueamento por relevância!

  return filtered;
}

/**
 * Retorna a lista única de marcas presentes no catálogo
 */
export async function getAllBrands(): Promise<string[]> {
  const products = await getAllProducts();
  const brands = new Set(products.map((p) => p.brand));
  return Array.from(brands).sort();
}

/**
 * Retorna os departamentos com contagem de produtos
 */
export async function getDepartmentsWithCount(): Promise<(Department & { count: number })[]> {
  const products = await getAllProducts();
  return DEPARTMENTS.map((dept) => ({
    ...dept,
    count: products.filter((p) => p.departmentId === dept.id).length,
  }));
}
