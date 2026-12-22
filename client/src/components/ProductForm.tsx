import { X, Upload, Plus, Trash2, ChevronsUpDown, Check } from 'lucide-react';
import {
  useState,
  useRef,
  useEffect,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { toast } from 'sonner';
import { getProductCategories, useAddProduct } from '../hooks/useStore';
import type { Categories, Variant } from '../types/product.types';

type Status = 'active' | 'low-stock' | 'unlisted';

type ProductFormProps = {
  setModal: React.Dispatch<React.SetStateAction<boolean>>;
};

const defaultVariant: Variant = {
  color: '',
  size: '',
  price: '',
};

const ProductForm = ({ setModal }: ProductFormProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [stock, setStock] = useState<number | ''>('');
  const [discount, setDiscount] = useState<number | ''>('');
  const [status, setStatus] = useState<Status>('unlisted');
  const [images, setImages] = useState<File[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false); // ✅ custom dropdown state
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isError } = getProductCategories();
  const addProductMutation = useAddProduct();

  // --------------------------------
  // Images
  // --------------------------------

  const handlePreview = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const fileArray = Array.from(e.target.files);
    if (images.length + fileArray.length > 5) {
      toast.error('You can upload a maximum of 5 images.');
      return;
    }
    if (fileArray.some((file) => file.size > 5 * 1024 * 1024)) {
      toast.error('Each image must be less than 5MB.');
      return;
    }
    setImages((prev) => [...prev, ...fileArray]);
    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // --------------------------------
  // Variants
  // --------------------------------

  const addVariant = () => {
    if (variants.length >= 10) {
      toast.error('Maximum of 10 variants for products.');
      return;
    }
    setVariants((prev) => [...prev, { ...defaultVariant }]);
  };

  const removeVariant = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const updateVariant = (
    index: number,
    field: keyof Variant,
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((variant, i) =>
        i === index
          ? {
              ...variant,
              [field]:
                field === 'price' ? (value === '' ? '' : Number(value)) : value,
            }
          : variant
      )
    );
  };

  // --------------------------------
  // Submit
  // --------------------------------

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) return toast.error('Please enter a product name.');
    if (!category) return toast.error('Please select a category.');
    if (!description.trim()) return toast.error('Please enter a description.');
    if (price === '' || price < 0)
      return toast.error('Please enter a valid price.');
    if (stock === '' || stock < 0)
      return toast.error('Please enter a valid stock.');
    if (images.length === 0)
      return toast.error('Please upload at least one image.');
    if (discount !== '' && (discount < 0 || discount > 100)) {
      return toast.error('Discount must be between 0 and 100.');
    }

    const formData = new FormData();
    formData.append('categoryId', category);
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('price', String(price));
    formData.append('stock', String(stock));
    formData.append('discount', String(discount || 0));
    formData.append('status', status);

    if (variants.length > 0) {
      formData.append('variants', JSON.stringify(variants));
    }

    images.forEach((image) => formData.append('images', image));

    try {
      await addProductMutation.mutateAsync(formData);
      toast.success('Product added successfully.');
      setModal(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to add product'
      );
    }
  };

  // --------------------------------
  // Styles
  // --------------------------------

  const inputCls =
    'text-xs px-2.5 py-2 border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 outline-none focus:border-primary-500 transition w-full';

  const labelCls = 'text-xs text-neutral-500 dark:text-neutral-400 font-medium';

  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 p-4'>
      <div className='w-full max-w-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 max-h-[90vh] overflow-y-auto'>
        {/* Header */}
        <div className='flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 sticky top-0 bg-white dark:bg-neutral-800 z-10'>
          <div>
            <p className='text-sm font-semibold text-neutral-900 dark:text-neutral-100'>
              Add Product
            </p>
            <p className='text-xs text-neutral-400'>
              Fill in the details to list a new product
            </p>
          </div>
          <button
            type='button'
            onClick={() => setModal(false)}
            className='p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition cursor-pointer'
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='flex flex-col gap-4 p-4'>
          {/* Image Upload */}
          <div className='flex items-start gap-3'>
            <label className='w-16 h-16 shrink-0 flex items-center justify-center border border-dashed border-neutral-300 dark:border-neutral-600 text-neutral-400 cursor-pointer hover:border-primary-500 hover:text-primary-500 transition'>
              <Upload size={16} />
              <input
                type='file'
                accept='image/png,image/jpeg,image/jpg'
                multiple
                onChange={handlePreview}
                className='hidden'
              />
            </label>

            <div className='flex flex-col gap-2'>
              <div>
                <p className='text-xs text-neutral-600 dark:text-neutral-300 font-medium'>
                  Product images
                </p>
                <p className='text-[10px] text-neutral-400'>
                  PNG or JPG · max 5MB · up to 5 images
                </p>
              </div>
              <div className='flex gap-1 flex-wrap'>
                {images.map((image, index) => (
                  <div
                    key={`${image.name}-${index}`}
                    className='relative w-15 h-15'
                  >
                    <img
                      src={URL.createObjectURL(image)}
                      alt={image.name}
                      className='w-full h-full object-cover border border-neutral-200 dark:border-neutral-700'
                    />
                    <button
                      type='button'
                      onClick={() => handleRemoveImage(index)}
                      className='absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center bg-red-500 text-white rounded-full cursor-pointer'
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Product Name */}
          <div className='flex flex-col gap-1'>
            <label className={labelCls}>
              Product name <span className='text-secondary-500'>*</span>
            </label>
            <input
              type='text'
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='e.g. Wireless Mouse'
              className={inputCls}
            />
          </div>

          {/* Description */}
          <div className='flex flex-col gap-1'>
            <label className={labelCls}>
              Description <span className='text-secondary-500'>*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder='Describe your product — material, features, dimensions...'
              rows={3}
              className={`${inputCls} resize-none`}
            />
          </div>

          {/* ✅ Custom Category Dropdown */}
          <div className='flex flex-col gap-1'>
            <label className={labelCls}>
              Category <span className='text-secondary-500'>*</span>
            </label>

            <div className='relative' ref={dropdownRef}>
              {/* Trigger */}
              <button
                type='button'
                onClick={() => setDropdownOpen((prev) => !prev)}
                disabled={isLoading || isError}
                className={`${inputCls} flex items-center justify-between text-left ${
                  !categoryLabel ? 'text-neutral-400' : ''
                }`}
              >
                <span className='truncate'>
                  {isLoading
                    ? 'Loading categories...'
                    : isError
                      ? 'Failed to load categories'
                      : categoryLabel || 'Select category'}
                </span>
                <ChevronsUpDown
                  size={13}
                  className='text-neutral-400 shrink-0 ml-2'
                />
              </button>

              {/* ✅ Dropdown list — stays inside modal */}
              {dropdownOpen && (
                <div className='absolute z-20 w-full mt-0.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 max-h-48 overflow-y-auto shadow-md'>
                  {data?.length === 0 ? (
                    <p className='text-xs text-neutral-400 px-3 py-2'>
                      No categories found
                    </p>
                  ) : (
                    data?.map((cat: Categories) => (
                      <button
                        key={cat.id}
                        type='button'
                        onClick={() => {
                          setCategory(String(cat.id));
                          setCategoryLabel(cat.name);
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left text-xs px-3 py-2 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-900 transition ${
                          category === String(cat.id)
                            ? 'text-primary-500 font-medium'
                            : 'text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        {cat.name}
                        {category === String(cat.id) && (
                          <Check
                            size={12}
                            className='text-primary-500 shrink-0'
                          />
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Price + Stock */}
          <div className='flex gap-3'>
            <div className='flex-1 flex flex-col gap-1'>
              <label className={labelCls}>
                Price (₱) <span className='text-secondary-500'>*</span>
              </label>
              <input
                type='number'
                min='0'
                step='0.01'
                value={price}
                onChange={(e) =>
                  setPrice(e.target.value === '' ? '' : Number(e.target.value))
                }
                placeholder='0.00'
                className={inputCls}
              />
            </div>
            <div className='flex-1 flex flex-col gap-1'>
              <label className={labelCls}>
                Stock <span className='text-secondary-500'>*</span>
              </label>
              <input
                type='number'
                min='0'
                value={stock}
                onChange={(e) =>
                  setStock(e.target.value === '' ? '' : Number(e.target.value))
                }
                placeholder='0'
                className={inputCls}
              />
            </div>
          </div>

          {/* Discount */}
          <div className='flex flex-col gap-1'>
            <label className={labelCls}>Discount (%)</label>
            <input
              type='number'
              min='0'
              max='100'
              step='1'
              value={discount}
              onChange={(e) =>
                setDiscount(e.target.value === '' ? '' : Number(e.target.value))
              }
              placeholder='0'
              className={inputCls}
            />
          </div>

          {/* Variants */}
          <div className='flex flex-col gap-2 border border-neutral-200 dark:border-neutral-700 p-3'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-xs font-medium text-neutral-700 dark:text-neutral-300'>
                  Variants
                </p>
                <p className='text-[10px] text-neutral-400'>
                  Optional — color, size, price per variant
                </p>
              </div>
              <span className='text-[10px] text-neutral-400'>
                {variants.length}/10
              </span>
            </div>

            {variants.length > 0 && (
              <div className='grid grid-cols-[1fr_1fr_80px_28px] gap-1.5 text-[10px] font-semibold text-neutral-400'>
                <span>Color</span>
                <span>Size</span>
                <span>Price (₱)</span>
                <span />
              </div>
            )}

            {variants.map((variant, index) => (
              <div
                key={index}
                className='grid grid-cols-[1fr_1fr_80px_28px] gap-1.5 items-center'
              >
                <input
                  type='text'
                  value={variant.color}
                  onChange={(e) =>
                    updateVariant(index, 'color', e.target.value)
                  }
                  placeholder='e.g. Black'
                  className={inputCls}
                />
                <input
                  type='text'
                  value={variant.size}
                  onChange={(e) => updateVariant(index, 'size', e.target.value)}
                  placeholder='e.g. M'
                  className={inputCls}
                />
                <input
                  type='number'
                  min='0'
                  step='0.01'
                  value={variant.price}
                  onChange={(e) =>
                    updateVariant(index, 'price', e.target.value)
                  }
                  placeholder='0.00'
                  className={inputCls}
                />
                <button
                  type='button'
                  onClick={() => removeVariant(index)}
                  className='w-7 h-7 flex items-center justify-center border border-neutral-200 dark:border-neutral-700 text-neutral-400 hover:border-secondary-500 hover:text-secondary-500 transition cursor-pointer'
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}

            <button
              type='button'
              onClick={addVariant}
              disabled={variants.length >= 10}
              className='flex items-center gap-1 text-xs text-primary-500 border border-dashed border-primary-500 px-2 py-1.5 hover:bg-primary-500 hover:text-white transition cursor-pointer w-fit mt-1 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              <Plus size={11} />
              Add row
            </button>
          </div>

          {/* Status */}
          <div className='flex flex-col gap-1'>
            <label className={labelCls}>Status</label>
            <div className='flex gap-2'>
              {(['active', 'low-stock', 'unlisted'] as Status[]).map(
                (value) => (
                  <button
                    key={value}
                    type='button'
                    onClick={() => setStatus(value)}
                    className={`flex-1 text-xs px-2.5 py-1.5 border transition cursor-pointer capitalize ${
                      status === value
                        ? 'bg-primary-500 border-primary-500 text-white'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:border-primary-500 hover:text-primary-500'
                    }`}
                  >
                    {value}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Actions */}
          <div className='flex justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-700 mt-1'>
            <button
              type='button'
              onClick={() => setModal(false)}
              className='text-xs px-3.5 py-2 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:border-primary-500 hover:text-primary-500 transition cursor-pointer'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={addProductMutation.isPending}
              className='text-xs px-3.5 py-2 bg-primary-500 hover:bg-primary-600 text-white transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {addProductMutation.isPending ? 'Adding...' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
