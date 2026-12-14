import { useQuery } from '@tanstack/react-query';

import { fetchTaxonomyLabels, type TaxonomyLabels } from './api';

const NO_LABELS: TaxonomyLabels = {};

/**
 * Returns the taxonomy ID -> name maps. Falls back to an empty object,
 * in which case the filters simply show the IDs.
 */
export const useTaxonomyLabels = (): TaxonomyLabels => {
    const { data } = useQuery({
        queryKey: ['courseTaxonomyLabels'],
        queryFn: fetchTaxonomyLabels,
        staleTime: 5 * 60 * 1000, // names rarely change; don't refetch on every filter click
        retry: false,
    });
    //The catalog can then display Technology, Programming, Python instead of 2, 3, 3.
    return data ?? NO_LABELS;
};