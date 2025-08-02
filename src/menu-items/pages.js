// assets
import { IconKey, IconCategory, IconList, IconPlus, IconChefHat  } from '@tabler/icons-react';

// constant
const icons = {
  IconKey,
  IconCategory,
  IconList,
  IconPlus,
  IconChefHat
};

// ==============================|| EXTRA PAGES MENU ITEMS ||============================== //

const pages = {
  id: 'pages',
  title: 'Pages',
  caption: 'Pages Caption',
  icon: icons.IconKey,
  type: 'group',
  children: [
    {
      id: 'authentication',
      title: 'Authentication',
      type: 'collapse',
      icon: icons.IconKey,
      children: [
        {
          id: 'login',
          title: 'login',
          type: 'item',
          url: '/pages/login',
          target: true
        },
        {
          id: 'register',
          title: 'register',
          type: 'item',
          url: '/pages/register',
          target: true
        }
      ]
    },
    {
      id: 'category-group',
      title: 'Category',
      type: 'collapse',
      icon: icons.IconCategory,
      children: [
        {
          id: 'category-list',
          title: 'List',
          type: 'item',
          url: '/category',
          icon: icons.IconList
        }
      ]
    },
    {
      id: 'food-group',
      title: 'Food',
      type: 'collapse',
      icon: icons.IconChefHat,
      children: [
        {
          id: 'food-list',
          title: 'List',
          type: 'item',
          url: '/food',
          icon: icons.IconList
        }
      ]
    },
    {
      id: 'food-type-group',
      title: 'Food Type',
      type: 'collapse',
      icon: icons.IconChefHat,
      children: [
        {
          id: 'food-type-list',
          title: 'List',
          type: 'item',
          url: '/food-type',
          icon: icons.IconList
        }
      ]
    }
  ]
};


export default pages;
