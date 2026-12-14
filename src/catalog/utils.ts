import { CheckboxFilter } from '@openedx/paragon';
import { IntlShape } from '@edx/frontend-platform/i18n';
import capitalize from 'lodash.capitalize';

import type { Aggregations, DataTableFilter } from '@src/data/course-list-search/types';
import type { GetPageTitleProps } from './types';
import messages from './messages';

import type { TaxonomyLabels } from '@src/data/course-taxonomy/api';
/**
 * Gets the display name for a language code.
 */
const getLanguageName = (languageCode: string, locale: string = 'en'): string => {
  try {
    const languageNames = new Intl.DisplayNames([locale], { type: 'language' });
    return languageNames.of(languageCode) || languageCode;
  } catch (error) {
    return capitalize(languageCode);
  }
};

// Show the taxonomy filters first, in this order.
const TAXONOMY_FILTER_ORDER = ['domain', 'category', 'subcategory'];

/**
 * Transforms aggregations into filter choices for DataTable.
 */
export const transformAggregationsToFilterChoices = (
  aggregations: Aggregations | undefined,
  intl: IntlShape,
  taxonomyLabels: TaxonomyLabels = {},
) => {
  if (!aggregations) { return []; }

  const headerMap: Record<string, string> = {
    org: intl.formatMessage(messages.organizations),
    language: intl.formatMessage(messages.languages),
    modes: intl.formatMessage(messages.courseTypes),
    domain: intl.formatMessage(messages.domain),
    category: intl.formatMessage(messages.category),
    subcategory: intl.formatMessage(messages.subcategory),
  };

  const columns = Object.entries(aggregations).map(([key, aggValue]) => {
    const terms = aggValue.terms || {};
    const filterChoices = Object.entries(terms).map(([termKey, count]) => {
      let displayName: string;
      if (key === 'language') {
        displayName = getLanguageName(termKey, intl.locale);
      } else {
        displayName = taxonomyLabels[key]?.[termKey] ?? capitalize(termKey);
      }

      return {
        name: displayName,
        number: count,
        value: termKey, // still the ID: that is what the backend filters on
      };
    });

    return {
      Header: headerMap[key] || capitalize(key),
      accessor: key,
      Filter: CheckboxFilter,
      filter: 'includesValue',
      filterChoices,
    };
  });

  const rank = (accessor: string) => {
    const index = TAXONOMY_FILTER_ORDER.indexOf(accessor);
    return index === -1 ? TAXONOMY_FILTER_ORDER.length : index;
  };

  return columns.sort((a, b) => rank(a.accessor) - rank(b.accessor));
};

/**
 * Compares two arrays of filters and returns true if they are the same.
 */
export const compareFilters = (
  filters1: DataTableFilter[] | undefined,
  filters2: DataTableFilter[] | undefined,
): boolean => {
  if (filters1 === filters2) {
    return true;
  }

  if (!filters1 || !filters2) {
    return false;
  }

  if (filters1.length !== filters2.length) {
    return false;
  }

  const createFilterKey = (filter: DataTableFilter) => {
    const sortedValues = [...filter.value].sort().join(',');
    return `${filter.id}:${sortedValues}`;
  };

  const set1 = new Set(filters1.map(createFilterKey));
  const set2 = new Set(filters2.map(createFilterKey));

  return set1.size === set2.size && [...set1].every(key => set2.has(key));
};

/**
 * Determines the appropriate page title based on search state and results.
 */
export const getPageTitle = ({
  intl,
  searchString,
  courseDataResultsLength,
}: GetPageTitleProps) => {
  if (!searchString) {
    return intl.formatMessage(messages.exploreCourses);
  }

  if ((courseDataResultsLength ?? 0) === 0) {
    return intl.formatMessage(messages.noSearchResults, { query: searchString });
  }

  return intl.formatMessage(messages.searchResults, { query: searchString });
};
