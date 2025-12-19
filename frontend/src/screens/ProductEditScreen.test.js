import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import axios from 'axios';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Store } from '../Store';
import ProductEditScreen from './ProductEditScreen';

jest.mock('axios');

const userInfo = {
  token: 'test-token',
};

const product = {
  _id: '123',
  name: 'Test Product',
  slug: 'test-product',
  price: 100,
  image: '/images/p1.jpg',
  images: [],
  category: 'Test Category',
  brand: 'Test Brand',
  countInStock: 10,
  description: 'Test description',
};

const renderComponent = () => {
  return render(
    <Store.Provider value={{ state: { userInfo } }}>
      <MemoryRouter initialEntries={['/admin/product/123']}>
        <Routes>
            <Route path="/admin/product/:id" element={<ProductEditScreen />} />
        </Routes>
      </MemoryRouter>
    </Store.Provider>
  );
};

describe('ProductEditScreen', () => {
  beforeEach(() => {
    axios.get.mockResolvedValue({ data: product });
    axios.put.mockResolvedValue({ data: { message: 'Product Updated' } });
    axios.post.mockResolvedValue({ data: { secure_url: '/images/new-image.jpg' } });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render product details', async () => {
    renderComponent();
    expect(await screen.findByDisplayValue('Test Product')).toBeInTheDocument();
    expect(screen.getByDisplayValue('test-product')).toBeInTheDocument();
    expect(screen.getByDisplayValue('100')).toBeInTheDocument();
  });

  it('should update product with new image', async () => {
    renderComponent();
    await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(1));

    const file = new File(['dummy content'], 'new-image.jpg', { type: 'image/jpeg' });
    const imageUploadInput = screen.getByLabelText('Upload Image');


    fireEvent.change(imageUploadInput, { target: { files: [file] } });

    await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(1));

    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    await waitFor(() => expect(axios.put).toHaveBeenCalledTimes(1));

    expect(axios.put).toHaveBeenCalledWith(
      '/api/products/123',
      expect.objectContaining({
        image: '/images/new-image.jpg',
      }),
      expect.any(Object)
    );
  });

  it('should not update product if image is empty', async () => {
    // Mock axios.get to return a product with an empty image
    axios.get.mockResolvedValue({ data: { ...product, image: '' } });

    renderComponent();
    await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(1));

    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    await waitFor(() => {
        expect(axios.put).not.toHaveBeenCalled();
    });
  });
});
