import { getConfig } from '@edx/frontend-platform';
import { getAuthenticatedHttpClient } from '@edx/frontend-platform/auth';

/** Example: { domain: { '2': 'Engineering' }, category: { '3': 'Software' }, ... } */
export type TaxonomyLabels = Record<string, Record<string, string>>;

// Facet name in the search index -> list endpoint in the course_taxonomy app
const TAXONOMY_ENDPOINTS: Record<string, string> = {
    domain: 'domains',
    category: 'categories',
    subcategory: 'subcategories',
};

/**
 * Fetches domains, categories and subcategories and maps each ID to its name.
 */
export const fetchTaxonomyLabels = async (): Promise<TaxonomyLabels> => {
    const baseUrl = `${getConfig().LMS_BASE_URL}/api/course_taxonomy/v1`;
    const client = getAuthenticatedHttpClient();

    const entries = await Promise.all(
        Object.entries(TAXONOMY_ENDPOINTS).map(async ([facet, path]) => {
            const { data } = await client.get(`${baseUrl}/${path}/`);
            const labels = Object.fromEntries(
                data.map((item: { id: number; name: string }) => [String(item.id), item.name]),
            );
            return [facet, labels];
        }),
    );

    return Object.fromEntries(entries);
};