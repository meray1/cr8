import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';

interface Variant {
  id: number;
  variant_name: string;
  quantity: number;
  price: number;
  image: string | null;
}

interface Product {
  id: number;
  product_name: string;
  description: string;
  price: number;
  quantity: number;
  image: string;
  variants: Variant[];
}

const ManageProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    product_name: '',
    description: '',
    price: '',
    quantity: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [hasVariants, setHasVariants] = useState(false);
  const [variants, setVariants] = useState<Array<{name: string; quantity: string; price: string; image: File | null}>>([{name: '', quantity: '', price: '', image: null}]);
  const [submitting, setSubmitting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/artist_products.php', {
        credentials: 'include'
      });
      const data = await response.json();
      console.log('Fetched products data:', data);
      if (data.success) {
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      product_name: '',
      description: '',
      price: '',
      quantity: ''
    });
    setImageFile(null);
    setHasVariants(false);
    setVariants([{name: '', quantity: '', price: '', image: null}]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const formDataObj = new FormData();
    formDataObj.append('product_name', formData.product_name);
    formDataObj.append('description', formData.description);
    formDataObj.append('price', formData.price);
    formDataObj.append('quantity', formData.quantity);
    formDataObj.append('has_variants', hasVariants ? '1' : '0');
    
    // Add product ID if editing
    if (editingProduct) {
      formDataObj.append('product_id', editingProduct.id.toString());
    }
    
    // Always upload main product image if provided
    if (imageFile) {
      formDataObj.append('image', imageFile);
    }
    
    if (hasVariants) {
      const validVariants = variants.filter(v => v.name.trim() !== '');
      formDataObj.append('variants', JSON.stringify(validVariants.map(v => ({
        name: v.name,
        quantity: v.quantity,
        price: v.price
      }))));
      
      validVariants.forEach((variant, index) => {
        if (variant.image) {
          formDataObj.append(`variant_image_${index}`, variant.image);
        }
      });
    }

    try {
      // Use different endpoint for editing vs adding
      const endpoint = editingProduct ? '/api/update_product.php' : '/api/add_product.php';
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        body: formDataObj
      });
      const data = await response.json();
      
      if (data.success) {
        alert(editingProduct ? 'Product updated successfully!' : 'Product added successfully!');
        setShowModal(false);
        resetForm();
        fetchProducts();
      } else {
        alert(data.message || 'Error adding product');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error adding product');
    } finally {
      setSubmitting(false);
    }
  };

  const addVariant = () => {
    setVariants([...variants, {name: '', quantity: '', price: '', image: null}]);
  };

  const removeVariant = (index: number) => {
    const newVariants = variants.filter((_, i) => i !== index);
    if (newVariants.length === 0) {
      // If removing the last variant, uncheck the checkbox and reset
      setHasVariants(false);
      setVariants([{name: '', quantity: '', price: '', image: null}]);
    } else {
      setVariants(newVariants);
    }
  };

  const updateVariantField = (index: number, field: 'name' | 'quantity' | 'price', value: string) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    setVariants(newVariants);
  };

  const updateVariantImage = (index: number, file: File | null) => {
    const newVariants = [...variants];
    newVariants[index].image = file;
    setVariants(newVariants);
  };

  const handleDelete = async (productId: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const formData = new FormData();
      formData.append('product_id', productId.toString());

      const response = await fetch('/api/delete_product.php', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });
      const data = await response.json();

      if (data.success) {
        alert('Product deleted successfully');
        fetchProducts();
      } else {
        alert(data.message || 'Error deleting product');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error deleting product');
    }
  };

  const handleEdit = (product: Product) => {
    console.log('Editing product:', product);
    console.log('Product variants:', product.variants);
    
    setEditingProduct(product);
    setFormData({
      product_name: product.product_name,
      description: product.description,
      price: product.price.toString(),
      quantity: product.quantity.toString()
    });
    
    // Reset image file but keep reference to existing image
    setImageFile(null);
    
    // Set variants if product has them
    if (product.variants && product.variants.length > 0) {
      console.log('Product has variants, setting them:', product.variants);
      setHasVariants(true);
      setVariants(product.variants.map(v => ({
        name: v.variant_name,
        quantity: v.quantity.toString(),
        price: v.price.toString(),
        image: null // Existing image, will be displayed separately
      })));
    } else {
      console.log('Product has no variants');
      setHasVariants(false);
      setVariants([{name: '', quantity: '', price: '', image: null}]);
    }
    
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background"></div>
      
      <div className="relative z-10 flex flex-col h-full overflow-hidden flex-1 max-w-7xl mx-auto px-4 w-full py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">Manage Products</h1>
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <span className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></span>
          </div>
        ) : (
          <Card className="border-border/50 bg-card/80 backdrop-blur-md shadow-sm">
            <div className="p-6 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-xl font-bold text-foreground">Your Products</h2>
              <Button 
                onClick={() => {
                  resetForm();
                  setShowModal(true);
                }}
              >
                Add New Product
              </Button>
            </div>
            
            <CardContent className="p-0">
              {products.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center">
                  <svg className="w-16 h-16 mb-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                  <p className="text-lg font-medium text-foreground">No products yet</p>
                  <p>Start by adding your first product!</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Image</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map(product => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <img 
                            src={`https://cr8appdev.dcism.org/${product.image}`} 
                            alt={product.product_name} 
                            className="w-16 h-16 object-cover rounded-md border border-border"
                            onError={(e) => { 
                              (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="64" height="64"%3E%3Crect width="64" height="64" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-size="14" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{product.product_name}</TableCell>
                        <TableCell>₱{parseFloat(product.price.toString()).toFixed(2)}</TableCell>
                        <TableCell>{product.quantity}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(product)} className="text-primary hover:text-primary/80 mr-2">Edit</Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(product.id)} className="text-destructive hover:text-destructive/80">Delete</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}

      {/* Add Product Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <Input
            label="Product Name"
            type="text"
            required
            value={formData.product_name}
            onChange={(e) => setFormData({...formData, product_name: e.target.value})}
          />
          
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Description</label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors resize-y min-h-[100px]"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-5">
            <Input
              label="Price (₱)"
              type="number"
              step="0.01"
              required
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
            />
            <Input
              label="Stock Quantity"
              type="number"
              required
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Product Image</label>
            {editingProduct && editingProduct.image && (
              <div className="mb-3">
                <p className="text-sm text-muted-foreground mb-1.5">Current image:</p>
                <img src={`https://cr8appdev.dcism.org/${editingProduct.image}`} alt="Current" className="h-20 w-20 object-cover rounded-md border border-border" />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              required={!editingProduct}
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
            {editingProduct && <p className="text-xs text-muted-foreground mt-1.5">Leave empty to keep current image</p>}
          </div>
          
          <div className="border-t border-border pt-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hasVariants}
                onChange={(e) => {
                  setHasVariants(e.target.checked);
                  if (!e.target.checked) setVariants([{name: '', quantity: '', price: '', image: null}]);
                }}
                className="h-5 w-5 rounded border-input text-primary focus:ring-primary focus:ring-offset-background bg-transparent"
              />
              <span className="text-sm font-medium text-foreground">This product has variants</span>
            </label>
          </div>

          {hasVariants && (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-foreground">Variants</label>
              {variants.map((variant, index) => (
                <div key={index} className="border border-border rounded-lg p-5 space-y-4 bg-muted/30">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-foreground">Variant {index + 1}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeVariant(index)}
                      className="text-destructive hover:text-destructive/80 h-8"
                    >
                      Remove
                    </Button>
                  </div>
                  <Input
                    label="Variant Name"
                    type="text"
                    value={variant.name}
                    onChange={(e) => updateVariantField(index, 'name', e.target.value)}
                    placeholder="e.g., Red, Large"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Price (₱)"
                      type="number"
                      step="0.01"
                      value={variant.price}
                      onChange={(e) => updateVariantField(index, 'price', e.target.value)}
                    />
                    <Input
                      label="Quantity"
                      type="number"
                      value={variant.quantity}
                      onChange={(e) => updateVariantField(index, 'quantity', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Variant Image</label>
                    {editingProduct && editingProduct.variants && editingProduct.variants[index]?.image && (
                      <div className="mb-2">
                        <img src={`https://cr8appdev.dcism.org/${editingProduct.variants[index].image}`} alt="Current variant" className="h-16 w-16 object-cover rounded-md border border-border" />
                        <p className="text-xs text-muted-foreground mt-1">Current image</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => updateVariantImage(index, e.target.files?.[0] || null)}
                      className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    {editingProduct && <p className="text-xs text-muted-foreground mt-1.5">Leave empty to keep current image</p>}
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addVariant}
                className="w-full border-dashed"
              >
                + Add Another Variant
              </Button>
            </div>
          )}
          
          <div className="flex justify-end gap-3 pt-6 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
            >
              {submitting ? (editingProduct ? 'Updating...' : 'Adding...') : (editingProduct ? 'Update Product' : 'Add Product')}
            </Button>
          </div>
        </form>
      </Modal>
      </div>
    </div>
  );
};

export default ManageProducts;
