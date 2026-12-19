import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, category } = req.query;

    const products = await prisma.product.findMany({
      where: {
        ...(search
          ? { name: { contains: String(search), mode: 'insensitive' } }
          : {}),
        ...(category && category !== 'ALL'
          ? { category: String(category) }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy danh sách sản phẩm' });
  }
};

export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findUnique({ where: { id } });

    if (!product) {
      res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
      return;
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy chi tiết sản phẩm' });
  }
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, price, stock, imageUrl, category } = req.body;

    if (!name || price === undefined || !category) {
      res.status(400).json({ message: 'Vui lòng nhập tên, giá và danh mục sản phẩm' });
      return;
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: Number(price),
        stock: Number(stock) || 0,
        imageUrl,
        category,
      },
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi tạo sản phẩm' });
  }
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const { name, description, price, stock, imageUrl, category } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        description,
        price: price !== undefined ? Number(price) : undefined,
        stock: stock !== undefined ? Number(stock) : undefined,
        imageUrl,
        category,
      },
    });

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi cập nhật sản phẩm' });
  }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Đã xóa sản phẩm' });
  } catch (error) {
    res.status(500).json({ message: 'Không thể xóa sản phẩm (có thể đã có trong đơn hàng)' });
  }
};