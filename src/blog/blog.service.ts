import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import slugify from 'slugify';

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateBlogDto) {
    const slug = slugify(dto.title, { lower: true, strict: true });

    return this.prisma.blog.create({
      data: {
        title: dto.title,
        slug,
        content: dto.content,
        summary: dto.summary,
        isPublished: dto.isPublished ?? false,
        userId,
      },
    });
  }

  async findAllPublished() {
    return this.prisma.blog.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true } },
      },
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.blog.findUnique({
      where: { slug },
      include: {
        user: { select: { id: true, email: true } },
        comments: true,
        likes: true,
      },
    });
  }

  async update(blogId: string, userId: string, dto: CreateBlogDto) {
    const blog = await this.prisma.blog.findUnique({
      where: { id: blogId },
    });

    if (!blog || blog.userId !== userId) {
      throw new ForbiddenException('You are not allowed to update this blog');
    }

    return this.prisma.blog.update({
      where: { id: blogId },
      data: {
        ...dto,
      },
    });
  }
}
