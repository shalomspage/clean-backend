export interface CreatePostInput {
  title: string;
  content: string;
  excerpt?: string;
  category?: string;
  featured?: boolean;
  image?: string;
  publishedAt?: Date;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  excerpt?: string;
  category?: string;
  featured?: boolean;
  image?: string;
  status?: string;
  publishedAt?: Date;
}

export interface CreateCommentInput {
  content: string;
  postId: string;
}

export interface PostResponse {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  slug: string;
  status: string;
  category: string;
  featured: boolean;
  image?: string;
  publishedAt?: Date;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  comments: CommentResponse[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CommentResponse {
  id: string;
  content: string;
  status: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  createdAt: Date;
}
