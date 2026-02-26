import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('blogs')
export class BlogController {
  constructor(private blogService: BlogService) {}

  // 🔐 Create blog (authenticated)
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Req() req, @Body() dto: CreateBlogDto) {
    return this.blogService.create(req.user.userId, dto);
  }

  // 🌍 Public: list blogs
  @Get()
  findAll() {
    return this.blogService.findAllPublished();
  }

  // 🌍 Public: single blog
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.blogService.findBySlug(slug);
  }

  // 🔐 Update blog (owner only)
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Req() req, @Body() dto: CreateBlogDto) {
    return this.blogService.update(id, req.user.userId, dto);
  }
}
