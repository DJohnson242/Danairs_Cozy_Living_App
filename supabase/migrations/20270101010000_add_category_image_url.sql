-- Give each category its own cover image, separate from product images.
alter table public.categories
  add column if not exists category_image_url text;

comment on column public.categories.category_image_url is
  'Public image URL for the category card; independent of product images.';
